import { z } from "zod";
import { isValidBirthday } from "./birthdays";
import { TOTAL_DAYS } from "./program";
import { HIGHLIGHT_COLORS, NOTE_MAX_CHARS } from "./verses";

export const pseudoSchema = z
  .string()
  .transform((value) => value.normalize("NFC").trim().replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .min(2, "Le pseudo doit contenir au moins 2 caractères.")
      .max(30, "Le pseudo ne peut pas dépasser 30 caractères.")
      .regex(/^[\p{L}\p{N}][\p{L}\p{M}\p{N} '’._-]*$/u, "Utilisez des lettres, des chiffres, des espaces ou - _ . '"),
  );

export const pinSchema = z.string().regex(/^\d{4}$/, "Le code PIN doit contenir 4 chiffres.");

export const loginSchema = z.object({ pseudo: pseudoSchema, pin: pinSchema });

export const registerSchema = z
  .object({ pseudo: pseudoSchema, pin: pinSchema, pinConfirm: z.string() })
  .refine((data) => data.pin === data.pinConfirm, { message: "Les deux codes PIN ne correspondent pas." });

export const changePinSchema = z
  .object({ currentPin: pinSchema, newPin: pinSchema, newPinConfirm: z.string() })
  .refine((data) => data.newPin === data.newPinConfirm, { message: "Les deux codes PIN ne correspondent pas." });

export const encouragementSchema = z
  .string()
  .transform((value) => value.trim())
  .pipe(z.string().min(1, "Écrivez un message.").max(240, "Le message ne peut pas dépasser 240 caractères."));

export const dayCheckSchema = z.object({
  day: z.number().int().min(1).max(TOTAL_DAYS),
  checked: z.boolean(),
});

export const formationCheckSchema = z.object({
  formation: z.number().int(),
  done: z.boolean(),
});

/**
 * Seuls les services de push des navigateurs sont acceptés : sans cette liste, un membre pourrait
 * faire envoyer des requêtes par le serveur vers n'importe quelle adresse.
 */
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /\.notify\.windows\.com$/, /(^|\.)push\.services\.mozilla\.com$/];

export function isAllowedPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:" && PUSH_HOSTS.some((host) => host.test(url.hostname));
  } catch {
    return false;
  }
}

export const pushSubscriptionSchema = z.object({
  endpoint: z.string().max(2048).refine(isAllowedPushEndpoint, "Service de notification non reconnu."),
  keys: z.object({ p256dh: z.string().min(1).max(512), auth: z.string().min(1).max(512) }),
});

export function normalizePseudo(displayName: string): string {
  return displayName.toLowerCase();
}

/** Au plus une page de lecture d'un coup. L'existence de chaque verset est vérifiée à part, sur le texte biblique. */
export const verseMarksSchema = z
  .object({
    verses: z
      .array(z.object({ book: z.string().max(40), chapter: z.number().int().min(1).max(50), verse: z.number().int().min(1).max(200) }))
      .min(1)
      .max(400),
    color: z.enum(HIGHLIGHT_COLORS).nullable().optional(),
    favorite: z.boolean().optional(),
    /** Une note vide revient à la supprimer. */
    note: z
      .string()
      .max(NOTE_MAX_CHARS * 2)
      .transform((value) => value.trim() || null)
      .pipe(z.string().max(NOTE_MAX_CHARS, `Une note ne peut pas dépasser ${NOTE_MAX_CHARS} caractères.`).nullable())
      .nullable()
      .optional(),
  })
  .refine((data) => data.color !== undefined || data.favorite !== undefined || data.note !== undefined)
  .refine((data) => data.note === undefined || data.verses.length === 1, { message: "Une note se met sur un seul verset." });

/** Nom WhatsApp noté par l'organisateur ; vide pour l'effacer. */
export const whatsappNameSchema = z
  .string()
  .transform((value) => value.normalize("NFC").trim().replace(/\s+/g, " ") || null)
  .pipe(z.string().max(60, "Le nom ne peut pas dépasser 60 caractères.").nullable());

/** Jour et mois de naissance, ou null pour l'effacer. */
export const birthdaySchema = z
  .object({ month: z.number().int().min(1).max(12), day: z.number().int().min(1).max(31) })
  .refine(({ month, day }) => isValidBirthday(month, day), "Cette date n'existe pas.")
  .nullable();
