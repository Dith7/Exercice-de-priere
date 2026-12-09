/**
 * Français ou anglais. Les textes restent à côté du code, en paires : t("Lire le passage", "Read the passage").
 * Ce fichier ne dépend de rien côté serveur : il sert aussi dans le navigateur.
 */

export type Locale = "fr" | "en";
export const LOCALES: readonly Locale[] = ["fr", "en"];
export const DEFAULT_LOCALE: Locale = "fr";
/** Choix gardé sur le téléphone, pour les pages vues avant de se connecter. */
export const LOCALE_COOKIE = "ep_langue";

export type Translate = (fr: string, en: string) => string;

export function isLocale(value: unknown): value is Locale {
  return value === "fr" || value === "en";
}

export function translator(locale: Locale): Translate {
  return (fr, en) => (locale === "en" ? en : fr);
}

/** Pour les dates et les nombres. */
export function intlLocale(locale: Locale): string {
  return locale === "en" ? "en-GB" : "fr-FR";
}

/** Les livres gardent leur nom français comme identifiant interne (plan de lecture, versets marqués). */
const BOOK_NAMES_EN: Record<string, string> = {
  Matthieu: "Matthew",
  Marc: "Mark",
  Luc: "Luke",
  Jean: "John",
  Actes: "Acts",
  Romains: "Romans",
  "1 Corinthiens": "1 Corinthians",
  "2 Corinthiens": "2 Corinthians",
  Galates: "Galatians",
  Éphésiens: "Ephesians",
  Philippiens: "Philippians",
  Colossiens: "Colossians",
  "1 Thessaloniciens": "1 Thessalonians",
  "2 Thessaloniciens": "2 Thessalonians",
  "1 Timothée": "1 Timothy",
  "2 Timothée": "2 Timothy",
  Tite: "Titus",
  Philémon: "Philemon",
  Hébreux: "Hebrews",
  Jacques: "James",
  "1 Pierre": "1 Peter",
  "2 Pierre": "2 Peter",
  "1 Jean": "1 John",
  "2 Jean": "2 John",
  "3 Jean": "3 John",
  Jude: "Jude",
  Apocalypse: "Revelation",
};

export function bookName(book: string, locale: Locale): string {
  return locale === "en" ? (BOOK_NAMES_EN[book] ?? book) : book;
}

/** « Matthieu 24–28 · Marc 1 » devient « Matthew 24–28 · Mark 1 ». */
export function passageLabel(passage: string, locale: Locale): string {
  if (locale === "fr") return passage;
  return passage
    .split(" · ")
    .map((part) => {
      const match = /^(.+?)( \d+(?:–\d+)?)?$/.exec(part);
      return match ? bookName(match[1], locale) + (match[2] ?? "") : part;
    })
    .join(" · ");
}

export const BIBLE_NAME: Record<Locale, string> = { fr: "Louis Segond 1910", en: "World English Bible" };

/** « Bible Louis Segond 1910, domaine public. » */
export function bibleCredit(locale: Locale): string {
  return locale === "en" ? "World English Bible, public domain." : "Bible Louis Segond 1910, domaine public.";
}

/** Codes des livres utilisés par YouVersion (bible.com), dans l'ordre du Nouveau Testament. */
const USFM: Record<string, string> = {
  Matthieu: "MAT",
  Marc: "MRK",
  Luc: "LUK",
  Jean: "JHN",
  Actes: "ACT",
  Romains: "ROM",
  "1 Corinthiens": "1CO",
  "2 Corinthiens": "2CO",
  Galates: "GAL",
  Éphésiens: "EPH",
  Philippiens: "PHP",
  Colossiens: "COL",
  "1 Thessaloniciens": "1TH",
  "2 Thessaloniciens": "2TH",
  "1 Timothée": "1TI",
  "2 Timothée": "2TI",
  Tite: "TIT",
  Philémon: "PHM",
  Hébreux: "HEB",
  Jacques: "JAS",
  "1 Pierre": "1PE",
  "2 Pierre": "2PE",
  "1 Jean": "1JN",
  "2 Jean": "2JN",
  "3 Jean": "3JN",
  Jude: "JUD",
  Apocalypse: "REV",
};

/** « Matthieu » devient « MAT » : sert aux liens YouVersion et aux noms des fichiers audio. */
export function usfmCode(book: string): string | null {
  return USFM[book] ?? null;
}

/**
 * Le chapitre lu par des comédiens sur YouVersion, dans le même texte que l'app :
 * Louis Segond 1910 (Bible Vivante) en français, World English Bible (Hosanna) en anglais.
 * Un simple lien : les enregistrements restent chez YouVersion.
 */
export function audioUrl(book: string, chapter: number, locale: Locale): string | null {
  const code = USFM[book];
  if (!code) return null;
  return locale === "en"
    ? `https://www.bible.com/audio-bible/206/${code}.${chapter}.WEBUS`
    : `https://www.bible.com/fr/audio-bible/93/${code}.${chapter}.LSG`;
}
