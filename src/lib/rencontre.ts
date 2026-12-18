import { z } from "zod";
import type { Locale } from "./i18n";
import { formatDateLong } from "./program";

/**
 * La rencontre de clôture « Viens ! », le dernier jour du programme.
 * Rien n'est montré aux lecteurs tant que l'organisateur n'a pas lancé les inscriptions.
 */

export const MEETING_NAME = "Viens !";

export type MeetingStatus = "attente" | "ouvert" | "ferme";
export type RegistrationStatus = "inscrit" | "absent" | "annule";

export type MeetingSettings = {
  status: MeetingStatus;
  date: string;
  time: string;
  place: string;
  placeDetails: string | null;
  invitationFr: string;
  invitationEn: string;
  /** Le flyer n'est montré aux lecteurs que si l'organisateur l'a permis. */
  flyerShared: boolean;
};

export const DEFAULT_MEETING: MeetingSettings = {
  status: "attente",
  date: "2026-12-22",
  time: "14h30",
  place: "Bois de Sainte Anastasie, Yaoundé",
  placeDetails: null,
  invitationFr:
    "Quarante-cinq jours dans la Parole : ça se fête ! Venez célébrer avec les autres lecteurs la fin du programme, partager ce que Dieu vous a montré et rendre grâce ensemble.",
  invitationEn:
    "Forty-five days in the Word: let's celebrate! Come and mark the end of the programme with the other readers, share what God has shown you and give thanks together.",
  flyerShared: false,
};

/** Le flyer (fichiers dans private/flyers, servis par /api/rencontre/flyer). */
export const FLYER_WIDTH = 2160;
export const FLYER_HEIGHT = 2700;
export const FLYER_ALT = {
  fr: "Flyer « Viens ! » : rencontre de clôture, mardi 22 décembre 2026 dès 14h30, Bois de Sainte Anastasie, Yaoundé. Louange, témoignages, prière, casse-croûte.",
  en: "“Viens !” flyer: closing gathering, Tuesday 22 December 2026 from 2:30 PM, Bois de Sainte Anastasie, Yaoundé. Worship, testimonies, prayer, snacks.",
};
export const flyerUrl = (file: string) => `/api/rencontre/flyer/${file}`;

export const HELP_OPTIONS = [
  { id: "accueil", fr: "Accueil", en: "Welcome" },
  { id: "louange", fr: "Louange", en: "Worship" },
  { id: "repas", fr: "Casse-croûte", en: "Snacks" },
  { id: "nattes", fr: "Nattes", en: "Mats" },
  { id: "installation", fr: "Installation et rangement", en: "Setting up and tidying" },
] as const;
export type HelpId = (typeof HELP_OPTIONS)[number]["id"];
const HELP_IDS = HELP_OPTIONS.map((option) => option.id) as [HelpId, ...HelpId[]];

export function helpLabel(id: string, locale: Locale = "fr"): string {
  return HELP_OPTIONS.find((option) => option.id === id)?.[locale] ?? id;
}

/** Les sous-équipes du programme. « aucune » : le lecteur n'appartient à aucune team. */
export const TEAMS = [
  { id: "temperance", label: "EDP TEMPÉRANCE" },
  { id: "patience", label: "EDP PATIENCE" },
  { id: "fidelite", label: "EDP FIDÉLITÉ" },
  { id: "grace", label: "EDP GRÂCE" },
  { id: "paix", label: "EDP PAIX" },
  { id: "sagesse", label: "EDP SAGESSE" },
] as const;
export const NO_TEAM = "aucune";
export type TeamId = (typeof TEAMS)[number]["id"] | typeof NO_TEAM;
const TEAM_IDS: [TeamId, ...TeamId[]] = [NO_TEAM, ...TEAMS.map((team) => team.id)];

/** « EDP PAIX », « Aucune team », ou « » si la team n'a pas été indiquée (inscriptions d'avant le champ). */
export function teamLabel(id: string | null | undefined, locale: Locale = "fr"): string {
  if (!id) return "";
  if (id === NO_TEAM) return locale === "en" ? "No team" : "Aucune team";
  return TEAMS.find((team) => team.id === id)?.label ?? id;
}

/** « mardi 22 décembre 2026 à 14h30 » */
export function meetingWhen(settings: Pick<MeetingSettings, "date" | "time">, locale: Locale = "fr"): string {
  const time = locale === "en" ? settings.time.replace(/^(\d{1,2})h(\d{2})?$/, (_, h, m) => `${h}:${m ?? "00"}`) : settings.time;
  return `${formatDateLong(settings.date, locale)} ${locale === "en" ? "at" : "à"} ${time}`;
}

const texte = (max: number) =>
  z
    .string()
    .transform((value) => value.replace(/\s+/g, " ").trim())
    .pipe(z.string().max(max, `${max} caractères au plus.`));
const facultatif = (max: number) =>
  z
    .string()
    .optional()
    .transform((value) => (value ?? "").replace(/[ \t]+/g, " ").trim())
    .pipe(z.string().max(max, `${max} caractères au plus.`))
    .transform((value) => value || null);

export const registrationSchema = z
  .object({
    fullName: texte(80).pipe(z.string().min(3, "Indiquez votre nom et votre prénom.")),
    phone: texte(30).pipe(z.string().regex(/^\+?[\d\s().-]{8,}$/, "Indiquez un numéro de téléphone valide.")),
    team: z.enum(TEAM_IDS, { error: "Indiquez votre team." }),
    highlight: facultatif(500),
    testimony: z.boolean({ error: "Dites-nous si vous souhaitez partager un témoignage." }),
    testimonyText: facultatif(500),
    prayer: facultatif(1000),
    help: z.array(z.enum(HELP_IDS)).max(HELP_IDS.length),
  })
  .transform((data) => ({ ...data, testimonyText: data.testimony ? data.testimonyText : null, help: [...new Set(data.help)] }));
export type RegistrationInput = z.input<typeof registrationSchema>;
export type Registration = z.output<typeof registrationSchema>;

export const meetingSettingsSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide."),
  time: texte(20).pipe(z.string().min(1, "Indiquez l'heure.")),
  place: texte(120).pipe(z.string().min(3, "Indiquez le lieu.")),
  placeDetails: facultatif(300),
  invitationFr: texte(600).pipe(z.string().min(10, "Le texte de l'invitation est trop court.")),
  invitationEn: texte(600).pipe(z.string().min(10, "The invitation text is too short.")),
});

/** Une cellule CSV : entre guillemets, guillemets doublés. Une formule (=, +, -, @) est neutralisée pour Excel ; un numéro de téléphone (+237 …) reste tel quel. */
export function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  const phone = /^\+[\d\s().-]+$/.test(text);
  const safe = !phone && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** Les messages prêts à copier pour WhatsApp, SMS ou les réseaux. */
export function meetingMessages(settings: MeetingSettings, appUrl: string): { id: string; title: string; text: string }[] {
  const quand = meetingWhen(settings);
  const lieu = settings.place + (settings.placeDetails ? ` (${settings.placeDetails})` : "");
  return [
    {
      id: "annonce",
      title: "Annonce",
      text: `🎉 *Rencontre de clôture « Viens ! »*

Quarante-cinq jours dans la Parole : ça se fête ! Vous avez lu tout le Nouveau Testament avec nous, venez célébrer la fin du programme Exercice de Prière.

📅 ${quand.charAt(0).toUpperCase() + quand.slice(1)}
📍 ${lieu}

Au programme : louange, témoignages, prière et un moment fraternel.

✍️ Inscrivez-vous dans l'application, c'est rapide : ${appUrl}/rencontre

« L'Esprit et l'épouse disent : Viens. » (Apocalypse 22.17)`,
    },
    {
      id: "rappel",
      title: "Rappel la veille",
      text: `⏰ *C'est demain !*

Rencontre de clôture « Viens ! »
📅 ${quand}
📍 ${lieu}

Vous êtes inscrit ? Votre carte d'invitation vous attend dans l'application. Pas encore inscrit ? Il est encore temps : ${appUrl}/rencontre

À demain, on vous attend ! 🙏`,
    },
    {
      id: "merci",
      title: "Remerciement",
      text: `🙏 *Merci !*

Merci à chacun d'être venu à la rencontre « Viens ! » et d'avoir marché avec nous ces 45 jours dans la Parole.

Le livre se termine, mais le chemin continue : relisez, priez, et dites à quelqu'un : « Viens ».

« Que la grâce du Seigneur Jésus soit avec vous tous. » (Apocalypse 22.21)`,
    },
  ];
}
