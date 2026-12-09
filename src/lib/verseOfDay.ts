import picks from "@/data/versets-du-jour.json";
import { verseText } from "./bible";
import type { Locale } from "./i18n";
import { chapterAnchor, formatReference } from "./verses";

export type VerseOfDay = { day: number; reference: string; text: string; href: string };

/** Un verset choisi à la main dans la lecture de chaque jour. */
const PICKS = picks as ReadonlyArray<{ day: number; book: string; chapter: number; verse: number }>;

/** Un verset cité seul : « … » quand il commence ou s'arrête au milieu d'une phrase. */
export function asExcerpt(text: string): string {
  let result = text.trim();
  if (/^[a-zà-ÿ]/.test(result)) result = `…${result}`;
  return result.replace(/[,;:]$/, "…");
}

export function verseOfDay(day: number, locale: Locale = "fr"): VerseOfDay | null {
  const pick = PICKS.find((item) => item.day === day);
  if (!pick) return null;
  return {
    day,
    reference: formatReference([pick], locale),
    text: asExcerpt(verseText(pick, locale)),
    href: `/lire/${day}#${chapterAnchor(pick)}-${pick.verse}`,
  };
}
