import segond from "@/data/segond-nt.json";
import web from "@/data/web-nt.json";
import type { Locale } from "./i18n";
import type { ChapterRef } from "./passages";

/**
 * Louis Segond 1910 en français, World English Bible en anglais : deux textes du domaine public.
 * Importés côté serveur seulement : le texte n'alourdit pas les scripts du navigateur.
 * Les livres gardent leurs clés françaises dans les deux fichiers.
 */
const BIBLES: Record<Locale, Record<string, string[][]>> = {
  fr: segond as Record<string, string[][]>,
  en: web as Record<string, string[][]>,
};

export function versesOf({ book, chapter }: ChapterRef, locale: Locale = "fr"): string[] {
  const verses = BIBLES[locale][book]?.[chapter - 1];
  if (!verses) throw new Error(`Texte biblique introuvable : ${book} ${chapter}.`);
  return verses;
}

/** L'existence d'un verset se juge sur la Louis Segond, qui sert de référence à la numérotation. */
export function verseExists({ book, chapter, verse }: { book: string; chapter: number; verse: number }): boolean {
  return typeof BIBLES.fr[book]?.[chapter - 1]?.[verse - 1] === "string";
}

export function verseText({ book, chapter, verse }: { book: string; chapter: number; verse: number }, locale: Locale = "fr"): string {
  const text = BIBLES[locale][book]?.[chapter - 1]?.[verse - 1] ?? BIBLES.fr[book]?.[chapter - 1]?.[verse - 1];
  if (typeof text !== "string") throw new Error(`Verset introuvable : ${book} ${chapter}:${verse}.`);
  return text;
}
