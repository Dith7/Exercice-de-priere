import { type Locale, bookName } from "./i18n";

export type ChapterRef = { book: string; chapter: number };

/** « Matthieu 24–28 · Marc 1 » devient la liste des chapitres. Sans numéro (Philémon, Jude…), le livre tient en un chapitre. */
export function parsePassage(passage: string): ChapterRef[] {
  return passage.split(" · ").flatMap((part) => {
    const match = /^(.+) (\d+)(?:–(\d+))?$/.exec(part);
    if (!match) return [{ book: part, chapter: 1 }];
    const first = Number(match[2]);
    const last = Number(match[3] ?? match[2]);
    return Array.from({ length: last - first + 1 }, (_, index) => ({ book: match[1], chapter: first + index }));
  });
}

export function chapterLabel({ book, chapter }: ChapterRef, passage: string, locale: Locale = "fr"): string {
  return passage.split(" · ").includes(book) ? bookName(book, locale) : `${bookName(book, locale)} ${chapter}`;
}

/** Jour du plan où se lit ce chapitre. */
export function dayOfChapter(readings: ReadonlyArray<{ day: number; passage: string }>, ref: ChapterRef): number | null {
  const found = readings.find((reading) => parsePassage(reading.passage).some((item) => item.book === ref.book && item.chapter === ref.chapter));
  return found?.day ?? null;
}
