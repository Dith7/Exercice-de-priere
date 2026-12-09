"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { members } from "@/lib/db/schema";
import { isLocale } from "@/lib/i18n";
import { getLocale, rememberLocale, saveLocale } from "@/lib/locale";
import { clearAttempts, reserveAttempt } from "@/lib/login-attempts";
import { isAdminPseudo, startSession } from "@/lib/session";
import { loginSchema, normalizePseudo, registerSchema } from "@/lib/validation";

/** `suggest` propose de changer d'onglet lorsque la personne s'est trompée de parcours. */
export type AuthResult = { ok: true } | { ok: false; error: string; suggest?: "connexion" | "creer" };

/** Connexion : seul parcours qui ouvre un compte existant. */
export async function login(input: { pseudo: string; pin: string }): Promise<AuthResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const pseudo = normalizePseudo(parsed.data.pseudo);
  const [member] = await db.select().from(members).where(eq(members.pseudo, pseudo));
  if (!member) return { ok: false, error: "Aucun compte ne porte ce pseudo.", suggest: "creer" };

  const attempt = await reserveAttempt(pseudo);
  if (!attempt.allowed) {
    return { ok: false, error: `Trop d'essais. Réessayez dans ${attempt.minutesLeft} min.` };
  }

  if (!(await bcrypt.compare(parsed.data.pin, member.pinHash))) {
    return {
      ok: false,
      error:
        attempt.remaining === 0
          ? "Code PIN incorrect. Trop d'essais : réessayez dans 15 min."
          : `Code PIN incorrect. Il vous reste ${attempt.remaining} essai${attempt.remaining > 1 ? "s" : ""}.`,
    };
  }

  await clearAttempts(pseudo);
  await startSession(member.id);
  // La langue suit le compte ; sans choix enregistré, celle de ce téléphone devient la sienne.
  if (isLocale(member.locale)) await rememberLocale(member.locale);
  else await saveLocale(member.id, await getLocale());
  return { ok: true };
}

/** Création : n'ouvre jamais un compte existant, même si le PIN saisi est le bon. */
export async function register(input: { pseudo: string; pin: string; pinConfirm: string }): Promise<AuthResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const pseudo = normalizePseudo(parsed.data.pseudo);
  if (isAdminPseudo(pseudo)) return { ok: false, error: "Ce pseudo est réservé. Choisissez-en un autre." };

  const inserted = await db
    .insert(members)
    .values({ pseudo, displayName: parsed.data.pseudo, pinHash: await bcrypt.hash(parsed.data.pin, 10), locale: await getLocale() })
    .onConflictDoNothing()
    .returning({ id: members.id });
  if (inserted.length === 0) {
    return { ok: false, error: "Ce pseudo est déjà pris. Choisissez-en un autre, ou connectez-vous si c'est le vôtre.", suggest: "connexion" };
  }

  await startSession(inserted[0].id);
  return { ok: true };
}
