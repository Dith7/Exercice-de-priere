/**
 * Bible audio : un fichier MP3 par chapitre et par langue, lu par la voix Charon (Gemini).
 * Ce fichier ne touche pas au disque : il sert au serveur, au script de production et aux tests.
 */
import { type Locale, bookName, usfmCode } from "./i18n";

/** « fr/MAT-26.mp3 » : le nom du fichier d'un chapitre, sans le dossier de la langue. */
export function audioFileName(book: string, chapter: number): string | null {
  const code = usfmCode(book);
  return code ? `${code}-${chapter}.mp3` : null;
}

export const AUDIO_FILE_PATTERN = /^[1-3A-Z][A-Z]{2}-\d{1,3}\.mp3$/;

/** Les épîtres numérotées se disent en toutes lettres : « 1 Corinthiens » serait lu « un Corinthiens ». */
const SPOKEN_FR: Record<string, string> = {
  "1 Corinthiens": "Première épître aux Corinthiens",
  "2 Corinthiens": "Deuxième épître aux Corinthiens",
  "1 Thessaloniciens": "Première épître aux Thessaloniciens",
  "2 Thessaloniciens": "Deuxième épître aux Thessaloniciens",
  "1 Timothée": "Première épître à Timothée",
  "2 Timothée": "Deuxième épître à Timothée",
  "1 Pierre": "Première épître de Pierre",
  "2 Pierre": "Deuxième épître de Pierre",
  "1 Jean": "Première épître de Jean",
  "2 Jean": "Deuxième épître de Jean",
  "3 Jean": "Troisième épître de Jean",
  Actes: "Actes des apôtres",
};

const ORDINAL_EN = ["", "First", "Second", "Third"];

export function spokenBookName(book: string, locale: Locale): string {
  if (locale === "fr") return SPOKEN_FR[book] ?? book;
  const name = bookName(book, "en");
  const match = /^([1-3]) (.+)$/.exec(name);
  return match ? `${ORDINAL_EN[Number(match[1])]} ${match[2]}` : name;
}

/** « Matthieu, chapitre 26. » ; un livre d'un seul chapitre se dit sans numéro : « Jude. » */
export function spokenHeading(book: string, chapter: number, chapterCount: number, locale: Locale): string {
  const name = spokenBookName(book, locale);
  if (chapterCount === 1) return `${name}.`;
  return locale === "en" ? `${name}, chapter ${chapter}.` : `${name}, chapitre ${chapter}.`;
}

/** La consigne donnée à la voix : celle de l'essai retenu (Matthieu 26, voix Charon). */
export const SPEECH_STYLE: Record<Locale, string> = {
  fr: "Lis ce chapitre de la Bible en français, d'une voix posée et chaleureuse, à un rythme calme : ",
  en: "Read this chapter of the Bible in English, in a calm and warm voice, at a gentle pace: ",
};

/**
 * Consigne de secours, plus explicite : sur certains chapitres (paraboles, questions), le modèle croit
 * qu'on lui parle et veut répondre par écrit au lieu de lire.
 */
export const SPEECH_STYLE_STRICT: Record<Locale, string> = {
  fr: "Lis à voix haute, mot pour mot et sans rien ajouter, d'une voix posée et chaleureuse, à un rythme calme, le texte biblique suivant : ",
  en: "Read aloud, word for word and adding nothing, in a calm and warm voice, at a gentle pace, the following Bible text: ",
};

export function speechText(book: string, chapter: number, chapterCount: number, verses: readonly string[], locale: Locale, strict = false): string {
  return (strict ? SPEECH_STYLE_STRICT : SPEECH_STYLE)[locale] + [spokenHeading(book, chapter, chapterCount, locale), ...verses].join(" ");
}

/** Mots comparables d'une transcription : minuscules, sans accents ni ponctuation. */
export function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((word) => word.length >= 3);
}

const HEADING_FILLERS = new Set(["epitre", "aux", "des", "first", "second", "third", "premiere", "deuxieme", "troisieme", "chapitre", "chapter"]);

/**
 * Le début entendu annonce bien ce chapitre : le nom du livre, avec une orthographe approximative tolérée
 * (la transcription écrit parfois « Mathieu »), ou à défaut les premiers mots du verset 1.
 */
export function startMatches(spokenBook: string, firstVerse: string, transcript: string): boolean {
  const heard = normalizeWords(transcript);
  const close = (expected: string, word: string) => expected === word || (expected.length >= 4 && word.slice(0, 4) === expected.slice(0, 4));
  const bookWords = normalizeWords(spokenBook).filter((word) => !HEADING_FILLERS.has(word));
  if (bookWords.some((expected) => heard.some((word) => close(expected, word)))) return true;
  const opening = normalizeWords(firstVerse).slice(0, 6);
  return opening.length > 0 && opening.filter((word) => heard.includes(word)).length / opening.length >= 0.5;
}

/** Part des derniers mots du chapitre retrouvés dans la transcription de la fin de l'enregistrement. */
export function endingMatch(lastVerse: string, transcript: string, count = 8): number {
  const expected = normalizeWords(lastVerse).slice(-count);
  if (expected.length === 0) return 1;
  const heard = new Set(normalizeWords(transcript));
  return expected.filter((word) => heard.has(word)).length / expected.length;
}

/** « 7:01 », « 1:02:03 » au-delà d'une heure. */
export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** Morceau suivant d'un chapitre lu en plusieurs fois : la même consigne, sans annonce du chapitre. */
export function segmentText(verses: readonly string[], locale: Locale, strict = false): string {
  return (strict ? SPEECH_STYLE_STRICT : SPEECH_STYLE)[locale] + verses.join(" ");
}
