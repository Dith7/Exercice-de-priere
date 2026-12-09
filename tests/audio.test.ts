import { describe, expect, it } from "vitest";
import segond from "@/data/segond-nt.json";
import { AUDIO_FILE_PATTERN, audioFileName, endingMatch, formatClock, speechText, spokenHeading } from "@/lib/audio";
import { parsePassage } from "@/lib/passages";
import { READING_PLAN } from "@/lib/plan";

describe("Bible audio", () => {
  it("nomme chaque chapitre du plan d'un fichier valide et unique", () => {
    const names = READING_PLAN.flatMap(({ passage }) => parsePassage(passage)).map((ref) => audioFileName(ref.book, ref.chapter));
    expect(names.every((name) => name !== null && AUDIO_FILE_PATTERN.test(name))).toBe(true);
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBe(260);
    expect(audioFileName("Matthieu", 26)).toBe("MAT-26.mp3");
    expect(audioFileName("1 Corinthiens", 13)).toBe("1CO-13.mp3");
  });

  it("refuse les noms de fichier détournés", () => {
    for (const name of ["../.env", "MAT-26.wav", "MAT-26.mp3/..", "mat-26.mp3", "MAT-1234.mp3"]) expect(AUDIO_FILE_PATTERN.test(name)).toBe(false);
  });

  it("annonce le chapitre comme on le dit à voix haute", () => {
    expect(spokenHeading("Matthieu", 26, 28, "fr")).toBe("Matthieu, chapitre 26.");
    expect(spokenHeading("1 Corinthiens", 13, 16, "fr")).toBe("Première épître aux Corinthiens, chapitre 13.");
    expect(spokenHeading("Jude", 1, 1, "fr")).toBe("Jude.");
    expect(spokenHeading("3 Jean", 1, 1, "fr")).toBe("Troisième épître de Jean.");
    expect(spokenHeading("2 Timothée", 3, 4, "en")).toBe("Second Timothy, chapter 3.");
    expect(spokenHeading("Apocalypse", 22, 22, "en")).toBe("Revelation, chapter 22.");
  });

  it("donne à lire la consigne, l'annonce puis tous les versets", () => {
    const verses = (segond as Record<string, string[][]>).Jude[0];
    const text = speechText("Jude", 1, 1, verses, "fr");
    expect(text.startsWith("Lis ce chapitre de la Bible en français")).toBe(true);
    expect(text).toContain(": Jude. ");
    expect(text.endsWith(verses[verses.length - 1])).toBe(true);
  });

  it("reconnaît une fin complète malgré la ponctuation et les accents", () => {
    const last = "Et étant sorti, il pleura amèrement.";
    expect(endingMatch(last, "« Avant que le coq chante » Et étant sorti, il pleura amerement")).toBe(1);
    expect(endingMatch(last, "Pierre se souvint de la parole que Jésus avait dite")).toBeLessThan(0.6);
  });

  it("affiche les durées comme un lecteur", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(421.7)).toBe("7:01");
    expect(formatClock(3723)).toBe("1:02:03");
    expect(formatClock(Number.NaN)).toBe("0:00");
  });
});

describe("vérification du début d'un chapitre", () => {
  it("tolère une orthographe approximative du livre", async () => {
    const { startMatches } = await import("@/lib/audio");
    expect(startMatches("Matthieu", "En ce moment, les disciples", "Mathieu, chapitre 18. En ce moment, les disciples s'approchèrent")).toBe(true);
    expect(startMatches("Première épître aux Corinthiens", "Paul, appelé", "Première épître aux Corinthiens, chapitre 1.")).toBe(true);
    expect(startMatches("Jude", "Jude, serviteur de Jésus-Christ", "Jude, serviteur de Jésus-Christ et frère de Jacques")).toBe(true);
  });

  it("refuse un début qui n'a rien à voir", async () => {
    const { startMatches } = await import("@/lib/audio");
    expect(startMatches("Matthieu", "Ce même jour, Jésus sortit de la maison", "Bien sûr, voici une réponse à votre question")).toBe(false);
  });
});
