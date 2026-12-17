"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { verseExists } from "@/lib/bible";
import { toBirthday } from "@/lib/birthdays";
import { markInstalled, setBirthday, setDayCheck, setFormationDone, setVerseMarks } from "@/lib/data";
import { db } from "@/lib/db";
import { members, pushSubscriptions } from "@/lib/db/schema";
import { getFormation, isFormationOpen } from "@/lib/formations";
import { clearAttempts, reserveAttempt } from "@/lib/login-attempts";
import { canCheckDay, getProgramState, programNow, programToday } from "@/lib/program";
import { deleteSubscription } from "@/lib/reminders";
import { endSession, getCurrentMember } from "@/lib/session";
import { registrationSchema } from "@/lib/rencontre";
import { getMeetingSettings, saveRegistration, setRegistrationStatus } from "@/lib/rencontreData";
import { getSurvey, validateAnswers } from "@/lib/survey";
import { saveSurveyResponse } from "@/lib/surveyData";
import { birthdaySchema, changePinSchema, dayCheckSchema, formationCheckSchema, pushSubscriptionSchema, verseMarksSchema } from "@/lib/validation";

export type ActionResult = { ok: true } | { ok: false; error: string };

const SESSION_EXPIRED: ActionResult = { ok: false, error: "Votre session a expiré. Reconnectez-vous." };

/** R3 et R4 : l'état voulu est explicite, répéter la même action n'a donc aucun effet. */
export async function setDayChecked(input: { day: number; checked: boolean }): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;

  const parsed = dayCheckSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Jour invalide." };

  const { day, checked } = parsed.data;
  if (!canCheckDay(getProgramState(), day)) {
    return { ok: false, error: "Le programme n'a pas encore commencé." };
  }

  await setDayCheck(member.id, day, checked, programNow());

  revalidatePath("/", "layout");
  return { ok: true };
}

/** Le membre déclare avoir lu la formation et répondu aux questions. Cela ne compte pas dans le classement. */
export async function setFormationRead(input: { formation: number; done: boolean }): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;

  const parsed = formationCheckSchema.safeParse(input);
  const formation = parsed.success ? getFormation(parsed.data.formation) : undefined;
  if (!parsed.success || !formation) return { ok: false, error: "Formation invalide." };
  if (!isFormationOpen(formation, programToday())) {
    return { ok: false, error: "Cette formation n'est pas encore ouverte." };
  }

  await setFormationDone(member.id, formation.n, parsed.data.done, programNow());
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Surligne, met en favori ou annote des versets, ou retire ces marques. */
export async function markVerses(input: unknown): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;

  const parsed = verseMarksSchema.safeParse(input);
  if (!parsed.success) {
    const tooLong = parsed.error.issues.find((issue) => issue.message.startsWith("Une note"));
    return { ok: false, error: tooLong?.message ?? "Verset introuvable." };
  }
  if (!parsed.data.verses.every(verseExists)) return { ok: false, error: "Verset introuvable." };

  const { verses, color, favorite, note } = parsed.data;
  await setVerseMarks(member.id, verses, { color, favorite, note }, new Date());
  return { ok: true };
}

/** L'app installée vient d'être ouverte, ou installée : on ne proposera plus de l'installer à ce membre. */
export async function recordInstall(): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;
  if (!member.installedAt) await markInstalled(member.id, new Date());
  return { ok: true };
}

export async function savePushSubscription(input: unknown): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;

  const parsed = pushSubscriptionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Abonnement aux rappels invalide." };

  const values = { memberId: member.id, p256dh: parsed.data.keys.p256dh, auth: parsed.data.keys.auth };
  await db
    .insert(pushSubscriptions)
    .values({ endpoint: parsed.data.endpoint, ...values })
    .onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: values });
  return { ok: true };
}

export async function removePushSubscription(endpoint: string): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;
  if (typeof endpoint !== "string") return { ok: false, error: "Abonnement invalide." };

  await deleteSubscription(member.id, endpoint);
  return { ok: true };
}

export async function changePin(input: {
  currentPin: string;
  newPin: string;
  newPinConfirm: string;
}): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;

  const parsed = changePinSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  const attempt = await reserveAttempt(member.pseudo);
  if (!attempt.allowed) return { ok: false, error: `Trop d'essais. Réessayez dans ${attempt.minutesLeft} min.` };

  const [row] = await db.select({ pinHash: members.pinHash }).from(members).where(eq(members.id, member.id));
  if (!(await bcrypt.compare(parsed.data.currentPin, row.pinHash))) {
    return { ok: false, error: "Le code PIN actuel est incorrect." };
  }

  await db
    .update(members)
    .set({ pinHash: await bcrypt.hash(parsed.data.newPin, 10) })
    .where(eq(members.id, member.id));
  await clearAttempts(member.pseudo);
  return { ok: true };
}

export async function logout(): Promise<void> {
  await endSession();
}

/** Jour et mois de naissance, facultatifs : pour que l'organisateur puisse souhaiter un joyeux anniversaire. */
export async function saveBirthday(input: unknown): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;
  const parsed = birthdaySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Cette date n'existe pas." };
  await setBirthday(member.id, parsed.data ? toBirthday(parsed.data.month, parsed.data.day) : null);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Réponse anonyme à un sondage : une seule par membre, enregistrée sans lien avec lui. */
export async function answerSurvey(input: { survey: string; answers: unknown }): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;
  const survey = typeof input?.survey === "string" ? getSurvey(input.survey) : undefined;
  if (!survey || !survey.isOpen(programToday())) return { ok: false, error: "Ce sondage n'est pas ouvert." };
  const checked = validateAnswers(survey, input.answers);
  if (!checked.ok) return checked;
  if (!(await saveSurveyResponse(member.id, survey.key, checked.answers))) return { ok: false, error: "Vous avez déjà répondu à ce sondage. Merci !" };
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------------------------------------------------------------- Rencontre de clôture « Viens ! »

const INSCRIPTIONS_FERMEES: ActionResult = { ok: false, error: "Les inscriptions sont closes." };

/** Inscription, ou modification d'une inscription, tant que l'organisateur n'a pas arrêté les inscriptions. */
export async function registerForMeeting(input: unknown): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;
  if ((await getMeetingSettings()).status !== "ouvert") return INSCRIPTIONS_FERMEES;

  const parsed = registrationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  await saveRegistration(member.id, parsed.data);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** « Je ne pourrai pas venir » (depuis la fenêtre) ou annulation d'une inscription (depuis la carte). */
export async function declineMeeting(kind: unknown): Promise<ActionResult> {
  const member = await getCurrentMember();
  if (!member) return SESSION_EXPIRED;
  if (kind !== "absent" && kind !== "annule") return { ok: false, error: "Choix invalide." };
  if ((await getMeetingSettings()).status !== "ouvert") return INSCRIPTIONS_FERMEES;

  await setRegistrationStatus(member.id, kind);
  revalidatePath("/", "layout");
  return { ok: true };
}
