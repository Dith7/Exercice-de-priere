import { describe, expect, it } from "vitest";
import { READING_PLAN } from "@/lib/plan";
import { dateOfDay, isSunday } from "@/lib/program";

const BOOKS: Array<[string, number]> = [
  ["Matthieu", 28], ["Marc", 16], ["Luc", 24], ["Jean", 21], ["Actes", 28], ["Romains", 16],
  ["1 Corinthiens", 16], ["2 Corinthiens", 13], ["Galates", 6], ["Éphésiens", 6], ["Philippiens", 4],
  ["Colossiens", 4], ["1 Thessaloniciens", 5], ["2 Thessaloniciens", 3], ["1 Timothée", 6], ["2 Timothée", 4],
  ["Tite", 3], ["Philémon", 1], ["Hébreux", 13], ["Jacques", 5], ["1 Pierre", 5], ["2 Pierre", 3],
  ["1 Jean", 5], ["2 Jean", 1], ["3 Jean", 1], ["Jude", 1], ["Apocalypse", 22],
];

function expand(passage: string): string[] {
  return passage.split(" · ").flatMap((part) => {
    const match = part.match(/^(.+?) (\d+)(?:–(\d+))?$/);
    // « Philémon », « 2 Jean » : livre d'un seul chapitre, écrit sans numéro.
    if (!match || ["1 Jean", "2 Jean", "3 Jean"].includes(part)) return [`${part} 1`];
    const from = Number(match[2]);
    const to = Number(match[3] ?? match[2]);
    return Array.from({ length: to - from + 1 }, (_, index) => `${match[1]} ${from + index}`);
  });
}

describe("plan de lecture", () => {
  it("compte 45 jours de 5 à 6 chapitres, 260 au total", () => {
    expect(READING_PLAN).toHaveLength(45);
    expect(READING_PLAN.reduce((sum, item) => sum + item.chapters, 0)).toBe(260);
    for (const item of READING_PLAN) expect([5, 6]).toContain(item.chapters);
  });

  it("annonce pour chaque jour le nombre de chapitres de son passage", () => {
    for (const item of READING_PLAN) expect(expand(item.passage)).toHaveLength(item.chapters);
  });

  it("couvre les 27 livres dans l'ordre, sans trou ni doublon", () => {
    const expected = BOOKS.flatMap(([book, count]) => Array.from({ length: count }, (_, index) => `${book} ${index + 1}`));
    expect(READING_PLAN.flatMap((item) => expand(item.passage))).toEqual(expected);
  });

  it("place les dimanches comme sur le calendrier papier", () => {
    const sundays = READING_PLAN.map((_, index) => index + 1).filter((day) => isSunday(dateOfDay(day)));
    expect(sundays).toEqual([1, 8, 15, 22, 29, 36, 43]);
  });
});
