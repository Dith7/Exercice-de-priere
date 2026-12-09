/** Versets surlignés, favoris et partagés. Ce fichier ne dépend pas du texte biblique : il sert aussi dans le navigateur. */
import { BIBLE_NAME, type Locale, bookName } from "./i18n";

export const BOOKS = [
  "Matthieu",
  "Marc",
  "Luc",
  "Jean",
  "Actes",
  "Romains",
  "1 Corinthiens",
  "2 Corinthiens",
  "Galates",
  "Éphésiens",
  "Philippiens",
  "Colossiens",
  "1 Thessaloniciens",
  "2 Thessaloniciens",
  "1 Timothée",
  "2 Timothée",
  "Tite",
  "Philémon",
  "Hébreux",
  "Jacques",
  "1 Pierre",
  "2 Pierre",
  "1 Jean",
  "2 Jean",
  "3 Jean",
  "Jude",
  "Apocalypse",
] as const;

export const HIGHLIGHT_COLORS = ["jaune", "vert", "bleu", "rose"] as const;
export type HighlightColor = (typeof HIGHLIGHT_COLORS)[number];

export const HIGHLIGHT_LABELS: Record<HighlightColor, string> = { jaune: "Jaune", vert: "Vert", bleu: "Bleu", rose: "Rose" };
export const HIGHLIGHT_LABELS_EN: Record<HighlightColor, string> = { jaune: "Yellow", vert: "Green", bleu: "Blue", rose: "Pink" };

export type VerseRef = { book: string; chapter: number; verse: number };
export type VerseMark = VerseRef & { color: HighlightColor | null; favorite: boolean; note: string | null };

export const NOTE_MAX_CHARS = 1000;

/** Au-delà, le texte devient illisible sur l'image à partager. */
export const SHARE_MAX_CHARS = 700;

export function verseKey({ book, chapter, verse }: VerseRef): string {
  return `${book}|${chapter}|${verse}`;
}

export function chapterAnchor({ book, chapter }: { book: string; chapter: number }): string {
  return `${book}-${chapter}`.replace(/\s/g, "-");
}

/** Ordre de la Bible : livre, chapitre, verset. */
export function compareVerses(a: VerseRef, b: VerseRef): number {
  const book = BOOKS.indexOf(a.book as (typeof BOOKS)[number]) - BOOKS.indexOf(b.book as (typeof BOOKS)[number]);
  return book || a.chapter - b.chapter || a.verse - b.verse;
}

/** « Jean 3:16 », « Jean 3:16–18, 20 », « Jean 3:36 ; 4:1–2 ». */
export function formatReference(refs: readonly VerseRef[], locale: Locale = "fr"): string {
  const sorted = [...refs].sort(compareVerses);
  const groups: { book: string; chapter: number; verses: number[] }[] = [];
  for (const ref of sorted) {
    const last = groups[groups.length - 1];
    if (last && last.book === ref.book && last.chapter === ref.chapter) {
      if (!last.verses.includes(ref.verse)) last.verses.push(ref.verse);
    } else groups.push({ book: ref.book, chapter: ref.chapter, verses: [ref.verse] });
  }
  const ranges = (verses: number[]) => {
    const parts: string[] = [];
    for (let i = 0; i < verses.length; i += 1) {
      let j = i;
      while (j + 1 < verses.length && verses[j + 1] === verses[j] + 1) j += 1;
      parts.push(j > i ? `${verses[i]}–${verses[j]}` : String(verses[i]));
      i = j;
    }
    return parts.join(", ");
  };
  return groups
    .map((group, index) => {
      const sameBook = index > 0 && groups[index - 1].book === group.book;
      return `${sameBook ? "" : `${bookName(group.book, locale)} `}${group.chapter}:${ranges(group.verses)}`;
    })
    .join(" ; ");
}

/** Texte copié ou envoyé avec l'image. */
export function verseShareText(texts: readonly string[], reference: string, locale: Locale = "fr"): string {
  if (locale === "en") return `“${texts.join(" ")}”\n${reference} (${BIBLE_NAME.en})`;
  return `« ${texts.join(" ")} »\n${reference} (Louis Segond)`;
}
