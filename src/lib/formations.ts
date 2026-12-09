import raw from "@/data/formations.json";
import rawEn from "@/data/formations-en.json";

export type Block =
  | { k: "p"; html: string; doux?: boolean }
  | { k: "h3"; html: string }
  | { k: "verset"; q: string; cite: string }
  | { k: "carte"; titre: string; html: string; rond?: string; svg?: string; or?: boolean }
  | { k: "liste"; items: string[] }
  | { k: "retenir"; html: string }
  | { k: "questions"; items: string[] }
  | { k: "question"; eti: string; html?: string }
  | { k: "plan"; items: string[] }
  | { k: "priere"; paras: string[]; eti?: string }
  | { k: "signature"; html: string }
  | { k: "nuit"; eti?: string; slogan?: string; blocs: Block[] };

export type FormationSection = { id: string; eti: string; rub: string; titre: string; blocs: Block[] };

export type Formation = {
  n: number;
  titre: string;
  titreCourt: string;
  sous: string;
  /** Jours de l'anneau en or sur la couverture : il avance d'une formation à l'autre. */
  anneau: number;
  /** Date d'ouverture, en heure de Douala (AAAA-MM-JJ). */
  ouverture: string;
  minutes: number;
  sections: FormationSection[];
  credit: string;
  /** Version anglaise, quand elle existe : mêmes champs de texte. */
  en?: { titre: string; titreCourt: string; sous: string; sections: FormationSection[]; credit: string };
};

/** Traduction anglaise, produite de la même source que les PDF anglais : mêmes sections, mêmes questions. */
const ENGLISH = rawEn as unknown as Array<{ n: number } & NonNullable<Formation["en"]>>;

export const FORMATIONS: Formation[] = (raw as unknown as Formation[]).map((formation) => {
  const en = ENGLISH.find((item) => item.n === formation.n);
  return en ? { ...formation, en: { titre: en.titre, titreCourt: en.titreCourt, sous: en.sous, sections: en.sections, credit: en.credit } } : formation;
});

export function getFormation(n: number): Formation | undefined {
  return FORMATIONS.find((formation) => formation.n === n);
}

/** Les dates ont toutes le format AAAA-MM-JJ : l'ordre alphabétique est l'ordre chronologique. */
export function isFormationOpen(formation: Formation, today: string): boolean {
  return formation.ouverture <= today;
}

export type FormationStep =
  | { kind: "lire"; formation: Formation }
  | { kind: "attendre"; formation: Formation }
  | { kind: "fini" };

/** La prochaine chose à faire : lire la première formation non terminée si elle est ouverte, sinon l'attendre. */
export function nextFormationStep(done: ReadonlySet<number>, today: string): FormationStep {
  const first = FORMATIONS.find((formation) => !done.has(formation.n));
  if (!first) return { kind: "fini" };
  return { kind: isFormationOpen(first, today) ? "lire" : "attendre", formation: first };
}

/** Titre court dans la langue choisie ; en attendant sa traduction, une formation garde son titre français. */
export function formationShortTitle(formation: Formation, locale: "fr" | "en"): string {
  return locale === "en" ? (formation.en?.titreCourt ?? formation.titreCourt) : formation.titreCourt;
}

/** Le texte d'une formation dans la langue choisie, ou en français tant que la traduction n'existe pas. */
export function formationContent(formation: Formation, locale: "fr" | "en") {
  const en = locale === "en" ? formation.en : undefined;
  return {
    titre: en?.titre ?? formation.titre,
    titreCourt: en?.titreCourt ?? formation.titreCourt,
    sous: en?.sous ?? formation.sous,
    sections: en?.sections ?? formation.sections,
    credit: en?.credit ?? formation.credit,
    /** Vrai quand un anglophone lit la version française faute de traduction. */
    frenchFallback: locale === "en" && !en,
  };
}
