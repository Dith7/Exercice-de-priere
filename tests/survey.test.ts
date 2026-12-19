import { describe, expect, it } from "vitest";
import { TEXT_MAX, cleanText, getSurvey, openSurvey, summarize, validateAnswers } from "../src/lib/survey";

const mi = getSurvey("mi-parcours-2026")!;
const bilan = getSurvey("bilan-2026")!;

describe("ouverture des sondages", () => {
  it("ouvre la mi-parcours du jour 22 au jour 41 (arrêtée le jour 42)", () => {
    expect(openSurvey("2026-11-28")).toBeUndefined(); // jour 21
    expect(openSurvey("2026-11-29")?.key).toBe("mi-parcours-2026"); // jour 22
    expect(openSurvey("2026-12-18")?.key).toBe("mi-parcours-2026"); // jour 41
    expect(openSurvey("2026-12-19")).toBeUndefined(); // jour 42 : arrêtée
    expect(openSurvey("2026-12-20")).toBeUndefined(); // jour 43
  });
  it("ouvre le bilan le dernier jour et jusqu'au 31 décembre", () => {
    expect(openSurvey("2026-12-22")?.key).toBe("bilan-2026");
    expect(openSurvey("2026-12-31")?.key).toBe("bilan-2026");
    expect(openSurvey("2027-01-01")).toBeUndefined();
  });
});

const BASE = { rythme: "tiens", quantite: "juste", moment: "soir", support: "app", scenes: "connais" };

describe("validation des réponses", () => {
  it("ne demande la note de Parole en Scène qu'à ceux qui la regardent", () => {
    expect(validateAnswers(mi, BASE).ok).toBe(true);
    expect(validateAnswers(mi, { ...BASE, scenes: "parfois" }).ok).toBe(false);
    const r = validateAnswers(mi, { ...BASE, scenes: "parfois", "scenes-note": 4 });
    expect(r.ok && r.answers["scenes-note"]).toBe(4);
    const ignore = validateAnswers(mi, { ...BASE, "scenes-note": 2 });
    expect(ignore.ok && ignore.answers["scenes-note"]).toBeUndefined();
  });
  it("accepte une réponse complète et ignore les champs inconnus", () => {
    const r = validateAnswers(mi, { ...BASE, aide: ["audio", "audio", "scenes"], suggestions: "  rien  ", intrus: "x" });
    expect(r).toEqual({ ok: true, answers: { ...BASE, aide: ["audio", "scenes"], suggestions: "rien" } });
  });
  it("refuse une question obligatoire manquante", () => {
    expect(validateAnswers(mi, { quantite: "juste" }).ok).toBe(false);
  });
  it("refuse une option inconnue", () => {
    expect(validateAnswers(mi, { ...BASE, rythme: "autre" }).ok).toBe(false);
    expect(validateAnswers(mi, { ...BASE, aide: ["pirate"] }).ok).toBe(false);
  });
  it("exige une note quand la composante a été utilisée", () => {
    const base = { note: 4, recommande: 9, parcours: "bout", revenir: "oui" };
    const usages = Object.fromEntries(bilan.questions.filter((q) => q.kind === "usage").map((q) => [q.id, { used: false }]));
    expect(validateAnswers(bilan, { ...base, ...usages }).ok).toBe(true);
    expect(validateAnswers(bilan, { ...base, ...usages, audio: { used: true } }).ok).toBe(false);
    const ok = validateAnswers(bilan, { ...base, ...usages, audio: { used: true, rating: 5, extra: 1 } });
    expect(ok.ok && ok.answers.audio).toEqual({ used: true, rating: 5 });
  });
  it("borne les notes", () => {
    expect(validateAnswers(bilan, { note: 6 }).ok).toBe(false);
    expect(validateAnswers(bilan, { note: 3, recommande: 11 }).ok).toBe(false);
  });
  it("nettoie et limite les textes", () => {
    expect(cleanText("a\u0000b\n\n\n\nc")).toBe("ab\n\nc");
    expect(cleanText("x".repeat(TEXT_MAX + 50))).toHaveLength(TEXT_MAX);
  });
});

describe("agrégation", () => {
  it("compte, fait les moyennes et trie les textes", () => {
    const results = summarize(mi, [
      { rythme: "tiens", quantite: "trop", aide: ["audio"], suggestions: "Zut" },
      { rythme: "tiens", quantite: "juste", aide: ["audio", "groupe"], suggestions: "Ah" },
    ]);
    const rythme = results.find((r) => r.id === "rythme")!;
    expect(rythme.kind === "choice" && rythme.counts.find((c) => c.id === "tiens")?.count).toBe(2);
    const aide = results.find((r) => r.id === "aide")!;
    expect(aide.kind === "multi" && aide.counts.find((c) => c.id === "audio")?.count).toBe(2);
    const sugg = results.find((r) => r.id === "suggestions")!;
    expect(sugg.kind === "text" && sugg.texts).toEqual(["Ah", "Zut"]);
  });
  it("calcule le score de recommandation", () => {
    const results = summarize(bilan, [{ recommande: 10 }, { recommande: 9 }, { recommande: 7 }, { recommande: 3 }]);
    const nps = results.find((r) => r.id === "recommande")!;
    expect(nps.kind === "nps" && nps.score).toBe(25);
  });
});
