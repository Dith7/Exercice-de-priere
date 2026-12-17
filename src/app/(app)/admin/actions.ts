"use server";

import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { encouragements, members } from "@/lib/db/schema";
import { clearAttempts, reserveAttempt } from "@/lib/login-attempts";
import { meetingSettingsSchema } from "@/lib/rencontre";
import { saveMeetingSettings, setPresent } from "@/lib/rencontreData";
import { getCurrentMember, hasAdminAccess, isAdminPseudo, startAdminSession } from "@/lib/session";
import { encouragementSchema, normalizePseudo, pseudoSchema, whatsappNameSchema } from "@/lib/validation";

const DENIED = { ok: false, error: "Accès refusé." } as const;

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

async function isAdmin(): Promise<boolean> {
  const member = await getCurrentMember();
  return Boolean(member && isAdminPseudo(member.pseudo) && (await hasAdminAccess(member.id)));
}

export async function unlockAdmin(passphrase: string): Promise<{ ok: boolean; error?: string }> {
  const member = await getCurrentMember();
  const expected = process.env.ADMIN_PASSPHRASE;
  if (!member || !isAdminPseudo(member.pseudo) || !expected) return { ok: false, error: "Accès refusé." };
  if (typeof passphrase !== "string") return { ok: false, error: "Phrase secrète incorrecte." };

  const key = `admin:${member.pseudo}`;
  const attempt = await reserveAttempt(key);
  if (!attempt.allowed) return { ok: false, error: `Trop d'essais. Réessayez dans ${attempt.minutesLeft} min.` };
  if (!timingSafeEqual(sha256(passphrase), sha256(expected))) return { ok: false, error: "Phrase secrète incorrecte." };

  await clearAttempts(key);
  await startAdminSession(member.id);
  return { ok: true };
}

/** Le PIN temporaire n'est affiché qu'une fois ; seul son hachage est conservé. */
export async function resetMemberPin(memberId: number): Promise<{ ok: true; pin: string } | { ok: false; error: string }> {
  if (!(await isAdmin())) return DENIED;
  if (!Number.isInteger(memberId)) return { ok: false, error: "Membre invalide." };

  const pin = String(randomInt(0, 10_000)).padStart(4, "0");
  const [updated] = await db
    .update(members)
    .set({ pinHash: await bcrypt.hash(pin, 10) })
    .where(eq(members.id, memberId))
    .returning({ pseudo: members.pseudo });
  if (!updated) return { ok: false, error: "Membre introuvable." };

  await clearAttempts(updated.pseudo);
  return { ok: true, pin };
}

export async function publishEncouragement(rawBody: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await isAdmin())) return DENIED;
  const parsed = encouragementSchema.safeParse(rawBody);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  await db.insert(encouragements).values({ body: parsed.data });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteEncouragement(id: number): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await isAdmin())) return DENIED;
  if (!Number.isInteger(id)) return { ok: false, error: "Message invalide." };

  await db.delete(encouragements).where(eq(encouragements.id, id));
  revalidatePath("/", "layout");
  return { ok: true };
}

type Result = { ok: true } | { ok: false; error: string };

/** Note le nom du membre dans le groupe WhatsApp, pour le reconnaître dans le bilan. */
export async function setWhatsappName(memberId: number, rawName: unknown): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  if (!Number.isInteger(memberId)) return { ok: false, error: "Membre invalide." };
  const parsed = whatsappNameSchema.safeParse(rawName);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const [updated] = await db.update(members).set({ whatsappName: parsed.data }).where(eq(members.id, memberId)).returning({ id: members.id });
  if (!updated) return { ok: false, error: "Membre introuvable." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

/** Corrige un pseudo. Le membre reste connecté, mais devra utiliser le nouveau pseudo pour se reconnecter. */
export async function renameMember(memberId: number, rawPseudo: unknown): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  if (!Number.isInteger(memberId)) return { ok: false, error: "Membre invalide." };
  const parsed = pseudoSchema.safeParse(rawPseudo);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const [current] = await db.select({ pseudo: members.pseudo }).from(members).where(eq(members.id, memberId));
  if (!current) return { ok: false, error: "Membre introuvable." };
  if (isAdminPseudo(current.pseudo)) return { ok: false, error: "Le compte organisateur ne se renomme pas ici." };
  const pseudo = normalizePseudo(parsed.data);
  if (isAdminPseudo(pseudo)) return { ok: false, error: "Ce pseudo est réservé." };
  try {
    await db.update(members).set({ pseudo, displayName: parsed.data }).where(eq(members.id, memberId));
  } catch {
    return { ok: false, error: "Ce pseudo est déjà pris par un autre membre." };
  }
  await clearAttempts(current.pseudo);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Supprime un compte (doublon, essai) avec toute sa progression. Le pseudo doit être retapé pour confirmer. */
export async function deleteMember(memberId: number, confirmation: unknown): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  if (!Number.isInteger(memberId)) return { ok: false, error: "Membre invalide." };
  const [current] = await db.select({ pseudo: members.pseudo }).from(members).where(eq(members.id, memberId));
  if (!current) return { ok: false, error: "Membre introuvable." };
  if (isAdminPseudo(current.pseudo)) return { ok: false, error: "Le compte organisateur ne peut pas être supprimé." };
  if (typeof confirmation !== "string" || normalizePseudo(confirmation.trim()) !== current.pseudo) {
    return { ok: false, error: "Retapez exactement le pseudo pour confirmer." };
  }
  await db.delete(members).where(eq(members.id, memberId));
  await clearAttempts(current.pseudo);
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------------------------------------------------------------- Rencontre de clôture « Viens ! »

/** Lance (« ouvert ») ou arrête (« ferme ») les inscriptions ; « attente » masque tout aux lecteurs. */
export async function setMeetingStatus(status: unknown): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  if (status !== "attente" && status !== "ouvert" && status !== "ferme") return { ok: false, error: "État invalide." };
  await saveMeetingSettings({ status });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateMeetingSettings(input: unknown): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  const parsed = meetingSettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  await saveMeetingSettings(parsed.data);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Montre le flyer aux lecteurs (page de la rencontre) ou le leur cache. */
export async function setFlyerShared(shared: unknown): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  if (typeof shared !== "boolean") return { ok: false, error: "Choix invalide." };
  await saveMeetingSettings({ flyerShared: shared });
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Pointage à l'arrivée, le jour J. */
export async function markMeetingPresence(memberId: number, present: unknown): Promise<Result> {
  if (!(await isAdmin())) return DENIED;
  if (!Number.isInteger(memberId) || typeof present !== "boolean") return { ok: false, error: "Pointage invalide." };
  if (!(await setPresent(memberId, present))) return { ok: false, error: "Cette personne n'est pas inscrite." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}
