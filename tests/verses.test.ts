import { describe, expect, it } from "vitest";
import segond from "@/data/segond-nt.json";
import { verseExists, verseText } from "@/lib/bible";
import { dayOfChapter, parsePassage } from "@/lib/passages";
import { READING_PLAN } from "@/lib/plan";
import { verseMarksSchema } from "@/lib/validation";
import { BOOKS, SHARE_MAX_CHARS, chapterAnchor, compareVerses, formatReference, verseShareText } from "@/lib/verses";

const v = (book: string, chapter: number, verse: number) => ({ book, chapter, verse });

describe("références des versets", () => {
  it("écrit une référence simple, des plages et des versets isolés", () => {
    expect(formatReference([v("Jean", 3, 16)])).toBe("Jean 3:16");
    expect(formatReference([v("Jean", 3, 18), v("Jean", 3, 16), v("Jean", 3, 17), v("Jean", 3, 20)])).toBe("Jean 3:16–18, 20");
    expect(formatReference([v("Jean", 4, 1), v("Jean", 3, 36)])).toBe("Jean 3:36 ; 4:1");
    expect(formatReference([v("Marc", 1, 1), v("Matthieu", 28, 20)])).toBe("Matthieu 28:20 ; Marc 1:1");
  });

  it("range les versets dans l'ordre de la Bible", () => {
    const sorted = [v("Apocalypse", 1, 1), v("1 Corinthiens", 13, 4), v("Jean", 3, 16), v("Jean", 1, 1)].sort(compareVerses);
    expect(sorted.map((ref) => ref.book + " " + ref.chapter)).toEqual(["Jean 1", "Jean 3", "1 Corinthiens 13", "Apocalypse 1"]);
  });

  it("connaît les 27 livres, dans l'ordre du texte biblique", () => {
    expect([...BOOKS]).toEqual(Object.keys(segond));
  });

  it("donne une ancre sans espace, reprise par la page de lecture", () => {
    expect(chapterAnchor({ book: "1 Corinthiens", chapter: 13 })).toBe("1-Corinthiens-13");
  });

  it("prépare le texte à copier ou envoyer", () => {
    expect(verseShareText(["Car Dieu a tant aimé le monde…"], "Jean 3:16")).toBe("« Car Dieu a tant aimé le monde… »\nJean 3:16 (Louis Segond)");
  });
});

describe("texte biblique", () => {
  it("vérifie que le verset existe", () => {
    expect(verseExists(v("Jean", 3, 16))).toBe(true);
    expect(verseExists(v("Jean", 3, 99))).toBe(false);
    expect(verseExists(v("Jean", 22, 1))).toBe(false);
    expect(verseExists(v("Genèse", 1, 1))).toBe(false);
    expect(verseText(v("Jean", 11, 35))).toMatch(/Jésus pleura/);
  });

  it("retrouve le jour du plan où se lit un chapitre", () => {
    const readings = READING_PLAN.map((item, index) => ({ day: index + 1, passage: item.passage }));
    expect(dayOfChapter(readings, { book: "Matthieu", chapter: 1 })).toBe(1);
    expect(dayOfChapter(readings, { book: "Apocalypse", chapter: 22 })).toBe(45);
    expect(dayOfChapter(readings, { book: "Genèse", chapter: 1 })).toBeNull();
  });
});

describe("validation des marques", () => {
  it("accepte une couleur, un favori, ou les deux", () => {
    expect(verseMarksSchema.safeParse({ verses: [v("Jean", 3, 16)], color: "jaune" }).success).toBe(true);
    expect(verseMarksSchema.safeParse({ verses: [v("Jean", 3, 16)], color: null }).success).toBe(true);
    expect(verseMarksSchema.safeParse({ verses: [v("Jean", 3, 16)], favorite: true }).success).toBe(true);
  });

  it("accepte une note sur un seul verset, et traite une note vide comme une suppression", () => {
    expect(verseMarksSchema.parse({ verses: [v("Jean", 3, 16)], note: "  Dieu m'aime.  " }).note).toBe("Dieu m'aime.");
    expect(verseMarksSchema.parse({ verses: [v("Jean", 3, 16)], note: "   " }).note).toBeNull();
    expect(verseMarksSchema.safeParse({ verses: [v("Jean", 3, 16), v("Jean", 3, 17)], note: "Deux versets" }).success).toBe(false);
    expect(verseMarksSchema.safeParse({ verses: [v("Jean", 3, 16)], note: "x".repeat(1001) }).success).toBe(false);
  });

  it("refuse une demande vide, une couleur inconnue ou trop de versets", () => {
    expect(verseMarksSchema.safeParse({ verses: [v("Jean", 3, 16)] }).success).toBe(false);
    expect(verseMarksSchema.safeParse({ verses: [], favorite: true }).success).toBe(false);
    expect(verseMarksSchema.safeParse({ verses: [v("Jean", 3, 16)], color: "noir" }).success).toBe(false);
    expect(verseMarksSchema.safeParse({ verses: Array(401).fill(v("Jean", 3, 16)), favorite: true }).success).toBe(false);
  });
});

describe("verset du jour", () => {
  it("existe pour chacun des 45 jours, dans la lecture de ce jour, et tient sur l'image", async () => {
    const { verseOfDay } = await import("@/lib/verseOfDay");
    const picks = (await import("@/data/versets-du-jour.json")).default;
    expect(picks.map((pick) => pick.day)).toEqual(Array.from({ length: 45 }, (_, index) => index + 1));
    for (const pick of picks) {
      const chapters = parsePassage(READING_PLAN[pick.day - 1].passage);
      expect(chapters.some((ref) => ref.book === pick.book && ref.chapter === pick.chapter), `jour ${pick.day}`).toBe(true);
      expect(verseExists(pick), `jour ${pick.day}`).toBe(true);
      const verse = verseOfDay(pick.day);
      expect(verse?.text.length).toBeLessThanOrEqual(SHARE_MAX_CHARS);
    }
    expect(verseOfDay(33)).toMatchObject({ reference: "1 Thessaloniciens 5:17", text: "Priez sans cesse.", href: "/lire/33#1-Thessaloniciens-5-17" });
  });

  it("signale un extrait qui commence ou s'arrête au milieu d'une phrase", async () => {
    const { asExcerpt } = await import("@/lib/verseOfDay");
    expect(asExcerpt("et déchargez-vous sur lui de tous vos soucis.")).toBe("…et déchargez-vous sur lui de tous vos soucis.");
    expect(asExcerpt("Car je n’ai point honte de l’Évangile, puis du Grec,")).toBe("Car je n’ai point honte de l’Évangile, puis du Grec…");
    expect(asExcerpt("Priez sans cesse.")).toBe("Priez sans cesse.");
  });
});

describe("écouter un chapitre sur YouVersion", () => {
  it("donne un lien pour chacun des 27 livres, dans la Bible de la langue choisie", async () => {
    const { audioUrl } = await import("@/lib/i18n");
    for (const book of BOOKS) {
      expect(audioUrl(book, 1, "fr"), book).toMatch(/^https:\/\/www\.bible\.com\/fr\/audio-bible\/93\/[1-3A-Z]{3}\.1\.LSG$/);
      expect(audioUrl(book, 1, "en"), book).toMatch(/^https:\/\/www\.bible\.com\/audio-bible\/206\/[1-3A-Z]{3}\.1\.WEBUS$/);
    }
    expect(audioUrl("1 Corinthiens", 13, "fr")).toBe("https://www.bible.com/fr/audio-bible/93/1CO.13.LSG");
    expect(audioUrl("Apocalypse", 22, "en")).toBe("https://www.bible.com/audio-bible/206/REV.22.WEBUS");
    expect(audioUrl("Genèse", 1, "fr")).toBeNull();
  });
});
