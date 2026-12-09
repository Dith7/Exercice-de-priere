import type { Locale } from "./i18n";

/**
 * Les messages d'erreur du serveur sont écrits en français ; l'écran les traduit ici pour les membres anglophones.
 * Un message inconnu reste en français plutôt que de disparaître.
 */
const ENGLISH: Record<string, string> = {
  "Votre session a expiré. Reconnectez-vous.": "Your session has expired. Please log in again.",
  "Jour invalide.": "Invalid day.",
  "Le programme n'a pas encore commencé.": "The programme has not started yet.",
  "Formation invalide.": "Invalid training.",
  "Cette formation n'est pas encore ouverte.": "This training is not open yet.",
  "Verset introuvable.": "Verse not found.",
  "Abonnement aux rappels invalide.": "Invalid reminder subscription.",
  "Abonnement invalide.": "Invalid subscription.",
  "Le code PIN actuel est incorrect.": "The current PIN code is incorrect.",
  "Aucun compte ne porte ce pseudo.": "No account has this username.",
  "Ce pseudo est réservé. Choisissez-en un autre.": "This username is reserved. Please choose another one.",
  "Ce pseudo est déjà pris. Choisissez-en un autre, ou connectez-vous si c'est le vôtre.": "This username is already taken. Choose another one, or log in if it is yours.",
  "Le pseudo doit contenir au moins 2 caractères.": "The username must have at least 2 characters.",
  "Le pseudo ne peut pas dépasser 30 caractères.": "The username cannot be longer than 30 characters.",
  "Utilisez des lettres, des chiffres, des espaces ou - _ . '": "Use letters, numbers, spaces or - _ . '",
  "Le code PIN doit contenir 4 chiffres.": "The PIN code must have 4 digits.",
  "Les deux codes PIN ne correspondent pas.": "The two PIN codes do not match.",
  "Une note se met sur un seul verset.": "A note goes on a single verse.",
  "Code PIN incorrect. Trop d'essais : réessayez dans 15 min.": "Incorrect PIN code. Too many attempts: try again in 15 min.",
};

const PATTERNS: Array<[RegExp, (...groups: string[]) => string]> = [
  [/^Trop d'essais\. Réessayez dans (\d+) min\.$/, (minutes) => `Too many attempts. Try again in ${minutes} min.`],
  [/^Code PIN incorrect\. Il vous reste (\d+) essais?\.$/, (left) => `Incorrect PIN code. ${left} attempt${left === "1" ? "" : "s"} left.`],
  [/^Une note ne peut pas dépasser (\d+) caractères\.$/, (max) => `A note cannot be longer than ${max} characters.`],
];

export function localizeMessage(message: string, locale: Locale): string {
  if (locale === "fr") return message;
  if (ENGLISH[message]) return ENGLISH[message];
  for (const [pattern, build] of PATTERNS) {
    const match = pattern.exec(message);
    if (match) return build(...match.slice(1));
  }
  return message;
}
