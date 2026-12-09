import { describe, expect, it } from "vitest";
import webNt from "@/data/web-nt.json";
import { FORMATIONS, getFormation, isFormationOpen, nextFormationStep } from "@/lib/formations";

const blocksOf = (n: number) => getFormation(n)!.sections.flatMap((section) => section.blocs);

describe("ouverture jour après jour", () => {
  const [f1, f2, f3] = FORMATIONS;

  it("ouvre chaque formation à sa date, ni avant ni plus tard", () => {
    expect(isFormationOpen(f1, "2026-11-04")).toBe(false);
    expect(isFormationOpen(f1, "2026-11-05")).toBe(true);
    expect(isFormationOpen(f2, "2026-11-05")).toBe(false);
    expect(isFormationOpen(f2, "2026-11-06")).toBe(true);
    expect(isFormationOpen(f3, "2026-11-06")).toBe(false);
    expect(isFormationOpen(f3, "2026-11-07")).toBe(true);
  });

  it("laisse tout ouvert pour ceux qui arrivent en retard", () => {
    expect(FORMATIONS.every((formation) => isFormationOpen(formation, "2026-12-01"))).toBe(true);
  });
});

describe("prochaine étape", () => {
  it("propose la première formation ouverte non terminée", () => {
    expect(nextFormationStep(new Set(), "2026-11-05")).toMatchObject({ kind: "lire", formation: { n: 1 } });
    expect(nextFormationStep(new Set([1]), "2026-11-06")).toMatchObject({ kind: "lire", formation: { n: 2 } });
  });

  it("fait attendre quand la suivante n'est pas encore ouverte", () => {
    expect(nextFormationStep(new Set([1]), "2026-11-05")).toMatchObject({ kind: "attendre", formation: { n: 2 } });
  });

  it("revient d'abord à une formation manquée", () => {
    expect(nextFormationStep(new Set([2]), "2026-11-07")).toMatchObject({ kind: "lire", formation: { n: 1 } });
  });

  it("s'arrête quand tout est terminé", () => {
    expect(nextFormationStep(new Set([1, 2, 3]), "2026-11-07")).toEqual({ kind: "fini" });
  });
});

describe("contenu", () => {
  it("compte 3 formations et 8 leçons de 10 questions chacune", () => {
    expect(FORMATIONS.map((formation) => formation.n)).toEqual([1, 2, 3]);
    const counts = [1, 2, 3].map((n) => blocksOf(n).flatMap((block) => (block.k === "questions" ? [block.items.length] : [])));
    expect(counts).toEqual([
      [10, 10, 10],
      [10, 10],
      [10, 10, 10],
    ]);
  });

  it("ne nomme SGS que dans le crédit", () => {
    for (const formation of FORMATIONS) {
      expect(JSON.stringify(formation.sections)).not.toContain("SGS");
      expect(formation.credit).toContain("SGS");
    }
  });

  it("ne garde aucune formule liée au jour de publication dans le groupe", () => {
    const text = JSON.stringify(FORMATIONS);
    for (const stale of ["jeudi, vendredi et samedi", "C’est <i>demain", "Rendez-vous demain", "retrouvez-la dans le groupe", "Demain, je lis"]) {
      expect(text).not.toContain(stale);
    }
  });

  it("ne porte dans le texte que les balises que l'écran sait afficher", () => {
    const withoutDrawings = JSON.stringify(FORMATIONS, (key, value) => (key === "svg" ? undefined : value));
    const tags = new Set([...withoutDrawings.matchAll(/<\/?([a-z0-9]+)/g)].map((match) => match[1]));
    expect([...tags].sort()).toEqual(["b", "br", "i"]);
  });

  it("garde les espaces insécables : la ponctuation ne se retrouve jamais seule en début de ligne", () => {
    const text = JSON.stringify(FORMATIONS, (key, value) => (key === "svg" ? undefined : value));
    expect(text.match(/.{20} [:;?!»]/g)).toBeNull();
    expect(text.match(/« .{20}/g)).toBeNull();
  });

  it("n'affiche aucun numéro de téléphone", () => {
    const text = JSON.stringify(FORMATIONS, (key, value) => (key === "svg" || key === "ouverture" ? undefined : value));
    expect(text.match(/\+\d/g)).toBeNull();
    expect(text.match(/\d(?:[\s\u00a0.-]?\d){7,}/g)).toBeNull();
  });

  it("donne un identifiant unique à chaque section", () => {
    for (const formation of FORMATIONS) {
      const ids = formation.sections.map((section) => section.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe("formations en anglais", () => {
  const web = Object.values(webNt as Record<string, string[][]>).flat(2).join(" ").replace(/\s+/g, " ").toLowerCase();
  // Les dessins des cartes contiennent des coordonnées, pas du texte.
  const textOf = (value: unknown) => JSON.stringify(value, (key, item) => (key === "svg" ? undefined : item));

  it("existent pour les trois formations, avec la même structure que le français", () => {
    for (const formation of FORMATIONS) {
      expect(formation.en, `formation ${formation.n}`).toBeDefined();
      expect(formation.en?.sections.length).toBe(formation.sections.length);
      formation.sections.forEach((section, index) => {
        const english = formation.en!.sections[index];
        expect(english.blocs.map((block) => block.k)).toEqual(section.blocs.map((block) => block.k));
      });
    }
  });

  it("gardent 10 questions par leçon", () => {
    for (const formation of FORMATIONS) {
      for (const section of formation.en!.sections.filter((item) => item.rub.endsWith("Review"))) {
        const questions = section.blocs.filter((block) => block.k === "questions").flatMap((block) => (block.k === "questions" ? block.items : []));
        expect(questions, section.rub).toHaveLength(10);
      }
    }
  });

  it("citent les versets mot pour mot dans la World English Bible", () => {
    const quotes = FORMATIONS.flatMap((formation) =>
      formation.en!.sections.flatMap((section) =>
        section.blocs.flatMap(function collect(block): string[] {
          if (block.k === "verset" && !block.cite.startsWith("After a message")) return [block.q];
          if (block.k === "nuit") return block.blocs.flatMap(collect);
          return [];
        }),
      ),
    );
    expect(quotes.length).toBe(9 - 1);
    for (const quote of quotes) expect(web.includes(quote.replace(/\s+/g, " ").toLowerCase().replace(/[.!?]+$/, "")), quote).toBe(true);
  });

  it("ne contiennent aucun numéro de téléphone, et ne citent SGS que dans le crédit", () => {
    for (const formation of FORMATIONS) {
      expect(textOf(formation.en)).not.toMatch(/\+?237|699|\d{2}[ .]?\d{2}[ .]?\d{2}[ .]?\d{2}/);
      expect(textOf(formation.en!.sections)).not.toMatch(/SGS/);
      expect(formation.en!.credit).toMatch(/SGS Ministry/);
      expect(formation.en!.credit).toMatch(/World English Bible/);
    }
  });
});
