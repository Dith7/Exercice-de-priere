import { describe, expect, it } from "vitest";
import segond from "@/data/segond-nt.json";
import { chapterLabel, parsePassage } from "@/lib/passages";
import { READING_PLAN } from "@/lib/plan";

const bible = segond as Record<string, string[][]>;

describe("parsePassage", () => {
  it("découpe un passage sur plusieurs livres", () => {
    expect(parsePassage("Marc 13–16 · Luc 1–2")).toEqual([
      { book: "Marc", chapter: 13 },
      { book: "Marc", chapter: 14 },
      { book: "Marc", chapter: 15 },
      { book: "Marc", chapter: 16 },
      { book: "Luc", chapter: 1 },
      { book: "Luc", chapter: 2 },
    ]);
  });

  it("comprend les livres numérotés et ceux d'un seul chapitre", () => {
    expect(parsePassage("1 Jean 2–3 · 2 Jean · Jude")).toEqual([
      { book: "1 Jean", chapter: 2 },
      { book: "1 Jean", chapter: 3 },
      { book: "2 Jean", chapter: 1 },
      { book: "Jude", chapter: 1 },
    ]);
  });

  it("n'ajoute pas de numéro aux livres d'un seul chapitre", () => {
    const passage = "Tite 3 · Philémon";
    expect(parsePassage(passage).map((ref) => chapterLabel(ref, passage))).toEqual(["Tite 3", "Philémon"]);
  });
});

describe("le plan de lecture et le texte", () => {
  const refs = READING_PLAN.map((item) => parsePassage(item.passage));

  it("chaque jour annonce le bon nombre de chapitres", () => {
    READING_PLAN.forEach((item, index) => expect(refs[index]).toHaveLength(item.chapters));
  });

  it("le plan couvre tout le Nouveau Testament, une seule fois et dans l'ordre", () => {
    const expected = Object.entries(bible).flatMap(([book, chapters]) => chapters.map((_, index) => ({ book, chapter: index + 1 })));
    expect(refs.flat()).toEqual(expected);
    expect(expected).toHaveLength(260);
  });

  it("chaque chapitre du plan a du texte", () => {
    for (const { book, chapter } of refs.flat()) {
      const verses = bible[book][chapter - 1];
      expect(verses.length).toBeGreaterThan(0);
      for (const verse of verses) expect(verse.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("le texte de Segond 1910", () => {
  const all = Object.values(bible).flat().flat();

  it("garde le nombre de versets attendu", () => {
    expect(all).toHaveLength(7958);
    expect(bible.Marc[9]).toHaveLength(52);
  });

  it("ne contient ni renvoi ni balise de la source", () => {
    for (const verse of all) expect(verse).not.toMatch(/\bcf\. |\bV\. \d|<|>/);
  });

  it("contient les passages de référence, avec les coquilles de la source corrigées", () => {
    expect(bible.Jean[2][15]).toContain("Car Dieu a tant aimé le monde");
    expect(bible.Marc[9][51]).toContain("Aussitôt il recouvra la vue");
    expect(bible.Matthieu[11][33]).toContain("de bonnes choses,");
    expect(bible.Actes[0][10]).toContain("viendra de la même manière");
    expect(bible["Hébreux"][3][11]).toContain("moelles");
    expect(bible.Apocalypse[21][20]).toContain("Que la grâce du Seigneur Jésus");
  });
});
