import type { Locale } from "./i18n";
import { programStateFor } from "./program";

/**
 * Les sondages anonymes du programme : un court sondage de mi-parcours, puis le bilan final.
 * Un membre ne répond qu'une fois à chaque sondage. Sa réponse est enregistrée sans aucun lien avec lui :
 * on note seulement, à part, qu'il a répondu.
 */

type Texte = Record<Locale, string>;
export type Option = { id: string; label: Texte };

/** Une question qui ne s'affiche que si une autre a reçu l'une de ces réponses. */
type Condition = { showIf?: { id: string; values: readonly string[] } };

export type Question = Condition &
  (
    | { id: string; kind: "choice"; label: Texte; options: readonly Option[]; required: boolean }
    | { id: string; kind: "multi"; label: Texte; options: readonly Option[]; required: boolean }
    | { id: string; kind: "rating"; label: Texte; required: boolean }
    | { id: string; kind: "nps"; label: Texte; required: boolean }
    | { id: string; kind: "usage"; label: Texte; required: boolean }
    | { id: string; kind: "text"; label: Texte; required: boolean }
  );

export type SurveyKey = "mi-parcours-2026" | "bilan-2026";

export type Survey = {
  key: SurveyKey;
  title: Texte;
  intro: Texte;
  minutes: number;
  questions: readonly Question[];
  /** Ouvert à cette date (« AAAA-MM-JJ », heure de Douala) ? */
  isOpen: (date: string) => boolean;
};

export const TEXT_MAX = 1000;

const o = (id: string, fr: string, en: string): Option => ({ id, label: { fr, en } });

const MI_PARCOURS: Survey = {
  key: "mi-parcours-2026",
  title: { fr: "Votre avis à mi-parcours", en: "Your mid-programme feedback" },
  intro: {
    fr: "Dix questions pour ajuster le programme pendant qu'il est encore temps. C'est anonyme : personne, pas même l'organisateur, ne peut savoir ce que vous avez répondu.",
    en: "Ten questions to adjust the programme while there is still time. It is anonymous: no one, not even the organiser, can see what you answered.",
  },
  minutes: 3,
  questions: [
    {
      id: "rythme",
      kind: "choice",
      label: { fr: "Comment vivez-vous le programme en ce moment ?", en: "How is the programme going for you right now?" },
      options: [o("tiens", "Je suis à jour", "I'm up to date"), o("retard", "J'ai du retard, mais je continue", "I'm behind, but I keep going"), o("decroche", "J'ai décroché", "I've dropped out")],
      required: true,
    },
    {
      id: "quantite",
      kind: "choice",
      label: { fr: "La lecture quotidienne (5 à 6 chapitres), c'est…", en: "The daily reading (5 to 6 chapters) is…" },
      options: [o("trop", "Trop", "Too much"), o("juste", "Juste bien", "Just right"), o("plus", "Je pourrais lire plus", "I could read more")],
      required: true,
    },
    {
      id: "moment",
      kind: "choice",
      label: { fr: "À quel moment lisez-vous le plus souvent ?", en: "When do you usually read?" },
      options: [o("matin", "Le matin", "In the morning"), o("journee", "Dans la journée", "During the day"), o("soir", "Le soir", "In the evening"), o("varie", "Ça varie", "It varies")],
      required: true,
    },
    {
      id: "support",
      kind: "choice",
      label: { fr: "Comment lisez-vous, la plupart du temps ?", en: "How do you read, most of the time?" },
      options: [
        o("app", "Le texte dans l'app", "The text in the app"),
        o("audio", "J'écoute la Bible audio", "I listen to the audio Bible"),
        o("papier", "Dans ma propre Bible", "In my own Bible"),
        o("melange", "Un mélange de tout ça", "A mix of these"),
      ],
      required: true,
    },
    {
      id: "scenes",
      kind: "choice",
      label: { fr: "Connaissez-vous Parole en Scène, la vidéo du jour dans l'app ?", en: "Do you know Parole en Scène, the daily video in the app?" },
      options: [
        o("chaque-jour", "Je la regarde presque chaque jour", "I watch it almost every day"),
        o("parfois", "Je la regarde de temps en temps", "I watch it from time to time"),
        o("connais", "Je la connais, mais je ne la regarde pas", "I know it, but I don't watch it"),
        o("inconnue", "Je ne savais pas qu'elle existait", "I didn't know it existed"),
      ],
      required: true,
    },
    {
      id: "scenes-note",
      kind: "rating",
      label: { fr: "Votre note pour Parole en Scène", en: "Your rating for Parole en Scène" },
      required: true,
      showIf: { id: "scenes", values: ["chaque-jour", "parfois"] },
    },
    {
      id: "aide",
      kind: "multi",
      label: { fr: "Qu'est-ce qui vous aide le plus à tenir ?", en: "What helps you most to keep going?" },
      options: [
        o("audio", "La Bible audio", "The audio Bible"),
        o("scenes", "Parole en Scène", "Parole en Scène"),
        o("verset", "Le verset du jour", "The verse of the day"),
        o("rappels", "Les rappels", "The reminders"),
        o("ligues", "Les ligues et le classement", "The leagues and the ranking"),
        o("groupe", "Le groupe WhatsApp", "The WhatsApp group"),
        o("formations", "Les formations", "The trainings"),
      ],
      required: false,
    },
    {
      id: "freins",
      kind: "multi",
      label: { fr: "Qu'est-ce qui vous freine, quand vous ne lisez pas ?", en: "What holds you back when you don't read?" },
      options: [
        o("temps", "Le manque de temps", "Lack of time"),
        o("quantite", "La quantité de lecture", "The amount of reading"),
        o("oubli", "J'oublie", "I forget"),
        o("comprendre", "Des passages difficiles à comprendre", "Passages that are hard to understand"),
        o("motivation", "La motivation", "Motivation"),
        o("technique", "Un souci avec l'app ou internet", "A problem with the app or the internet"),
      ],
      required: false,
    },
    { id: "changer", kind: "text", label: { fr: "Une chose à changer ou à ajouter dès maintenant ?", en: "One thing to change or add right now?" }, required: false },
    { id: "suggestions", kind: "text", label: { fr: "Vos suggestions, ou un mot pour l'équipe", en: "Your suggestions, or a word for the team" }, required: false },
  ],
  isOpen: (date) => {
    const state = programStateFor(date);
    // Arrêté le 19 décembre 2026 (jour 42) à la demande de l'équipe : les réponses
    // déjà reçues restent visibles dans l'admin, mais on n'en recueille plus.
    return state.phase === "active" && state.day >= 22 && state.day <= 41;
  },
};

const usage = (id: string, fr: string, en: string): Question => ({ id, kind: "usage", label: { fr, en }, required: true });

const BILAN: Survey = {
  key: "bilan-2026",
  title: { fr: "Le bilan du programme", en: "Programme review" },
  intro: {
    fr: "Quelques minutes pour préparer la prochaine édition. C'est anonyme : personne, pas même l'organisateur, ne peut savoir ce que vous avez répondu.",
    en: "A few minutes to help prepare the next edition. It is anonymous: no one, not even the organiser, can see what you answered.",
  },
  minutes: 5,
  questions: [
    { id: "note", kind: "rating", label: { fr: "Votre note globale du programme", en: "Your overall rating of the programme" }, required: true },
    { id: "recommande", kind: "nps", label: { fr: "Recommanderiez-vous l'Exercice de Prière à un proche ?", en: "Would you recommend Exercice de Prière to someone close to you?" }, required: true },
    {
      id: "parcours",
      kind: "choice",
      label: { fr: "Jusqu'où êtes-vous allé ?", en: "How far did you get?" },
      options: [o("bout", "Jusqu'au bout", "All the way"), o("plus-moitie", "Plus de la moitié", "More than half"), o("moins-moitie", "Moins de la moitié", "Less than half")],
      required: true,
    },
    usage("plan", "Le plan de lecture et les cases à cocher", "The reading plan and the checkboxes"),
    usage("lecture", "La lecture dans l'app (le texte de la Bible)", "Reading in the app (the Bible text)"),
    usage("audio", "La Bible audio", "The audio Bible"),
    usage("scenes", "Parole en Scène (les vidéos)", "Parole en Scène (the videos)"),
    usage("verset", "Le verset du jour et son partage", "The verse of the day and sharing it"),
    usage("versets", "Mes versets et les notes", "My verses and notes"),
    usage("formations", "Les formations", "The trainings"),
    usage("ligues", "Les ligues et le classement", "The leagues and the ranking"),
    usage("groupe", "La page du groupe", "The group page"),
    usage("rappels", "Les rappels (notifications)", "The reminders (notifications)"),
    { id: "change", kind: "text", label: { fr: "Qu'est-ce que le programme a changé dans votre vie de prière ou de lecture ?", en: "What did the programme change in your prayer or reading life?" }, required: false },
    { id: "garder", kind: "text", label: { fr: "Qu'est-ce qu'il faudrait garder absolument ?", en: "What should absolutely be kept?" }, required: false },
    { id: "ajouter", kind: "text", label: { fr: "Qu'est-ce qu'il faudrait changer ou ajouter pour la prochaine édition ?", en: "What should be changed or added for the next edition?" }, required: false },
    {
      id: "revenir",
      kind: "choice",
      label: { fr: "Participeriez-vous à une prochaine édition ?", en: "Would you take part in a future edition?" },
      options: [o("oui", "Oui", "Yes"), o("peut-etre", "Peut-être", "Maybe"), o("non", "Non", "No")],
      required: true,
    },
  ],
  isOpen: (date) => {
    const state = programStateFor(date);
    return (state.phase === "active" && state.day === 45) || (state.phase === "after" && date <= "2026-12-31");
  },
};

export const SURVEYS: readonly Survey[] = [MI_PARCOURS, BILAN];

export function getSurvey(key: string): Survey | undefined {
  return SURVEYS.find((survey) => survey.key === key);
}

/** Le sondage ouvert à cette date, s'il y en a un. */
export function openSurvey(date: string): Survey | undefined {
  return SURVEYS.find((survey) => survey.isOpen(date));
}

export type UsageAnswer = { used: boolean; rating?: number };
export type AnswerValue = string | string[] | number | UsageAnswer;
export type Answers = Record<string, AnswerValue>;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isInt = (value: unknown, min: number, max: number): value is number => Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

/** La question est-elle affichée, vu les réponses déjà données ? */
export function isShown(question: Question, answers: Readonly<Record<string, unknown>>): boolean {
  if (!question.showIf) return true;
  const value = answers[question.showIf.id];
  return typeof value === "string" && question.showIf.values.includes(value);
}

/** Retire les caractères de contrôle (sauf retours à la ligne), coupe les espaces et limite la longueur. */
export function cleanText(value: string): string {
  return value
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, TEXT_MAX);
}

/**
 * Vérifie les réponses envoyées par le navigateur et n'en garde que la forme attendue.
 * Une question facultative laissée vide n'apparaît pas dans le résultat.
 */
export function validateAnswers(survey: Survey, input: unknown): { ok: true; answers: Answers } | { ok: false; error: string } {
  if (!isRecord(input)) return { ok: false, error: "Réponses invalides." };
  const answers: Answers = {};
  for (const question of survey.questions) {
    if (!isShown(question, answers)) continue;
    const raw = input[question.id];
    const missing = () => (question.required ? { ok: false as const, error: `Réponse manquante : ${question.label.fr}` } : null);
    switch (question.kind) {
      case "choice": {
        if (raw === undefined || raw === null || raw === "") { const m = missing(); if (m) return m; break; }
        if (typeof raw !== "string" || !question.options.some((option) => option.id === raw)) return { ok: false, error: "Réponses invalides." };
        answers[question.id] = raw;
        break;
      }
      case "multi": {
        if (raw === undefined || raw === null || (Array.isArray(raw) && raw.length === 0)) { const m = missing(); if (m) return m; break; }
        if (!Array.isArray(raw) || !raw.every((id) => typeof id === "string" && question.options.some((option) => option.id === id))) return { ok: false, error: "Réponses invalides." };
        answers[question.id] = [...new Set(raw as string[])];
        break;
      }
      case "rating":
      case "nps": {
        if (raw === undefined || raw === null) { const m = missing(); if (m) return m; break; }
        if (!isInt(raw, question.kind === "rating" ? 1 : 0, question.kind === "rating" ? 5 : 10)) return { ok: false, error: "Réponses invalides." };
        answers[question.id] = raw;
        break;
      }
      case "usage": {
        if (raw === undefined || raw === null) { const m = missing(); if (m) return m; break; }
        if (!isRecord(raw) || typeof raw.used !== "boolean") return { ok: false, error: "Réponses invalides." };
        if (!raw.used) { answers[question.id] = { used: false }; break; }
        if (!isInt(raw.rating, 1, 5)) return { ok: false, error: `Donnez une note à : ${question.label.fr}` };
        answers[question.id] = { used: true, rating: raw.rating };
        break;
      }
      case "text": {
        if (raw !== undefined && raw !== null && typeof raw !== "string") return { ok: false, error: "Réponses invalides." };
        const text = typeof raw === "string" ? cleanText(raw) : "";
        if (!text) { const m = missing(); if (m) return m; break; }
        answers[question.id] = text;
        break;
      }
    }
  }
  return { ok: true, answers };
}

// ---------- Les résultats, pour l'organisateur ----------

export type QuestionResult =
  | { id: string; kind: "choice" | "multi"; label: string; answered: number; counts: { id: string; label: string; count: number }[] }
  | { id: string; kind: "rating"; label: string; answered: number; average: number | null; counts: number[] }
  | { id: string; kind: "nps"; label: string; answered: number; average: number | null; score: number | null; promoters: number; passives: number; detractors: number }
  | { id: string; kind: "usage"; label: string; answered: number; used: number; average: number | null; counts: number[] }
  | { id: string; kind: "text"; label: string; answered: number; texts: string[] };

const moyenne = (values: number[]) => (values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : null);

/** Agrège les réponses. Les textes sont triés par ordre alphabétique, pour ne rien laisser deviner de l'ordre d'arrivée. */
export function summarize(survey: Survey, responses: readonly Answers[]): QuestionResult[] {
  return survey.questions.map((question): QuestionResult => {
    const values = responses.map((answers) => answers[question.id]).filter((value) => value !== undefined);
    const label = question.label.fr;
    switch (question.kind) {
      case "choice":
      case "multi": {
        const counts = question.options.map((option) => ({
          id: option.id,
          label: option.label.fr,
          count: values.filter((value) => (Array.isArray(value) ? value.includes(option.id) : value === option.id)).length,
        }));
        return { id: question.id, kind: question.kind, label, answered: values.length, counts };
      }
      case "rating": {
        const notes = values.filter((value): value is number => typeof value === "number");
        return { id: question.id, kind: "rating", label, answered: notes.length, average: moyenne(notes), counts: [1, 2, 3, 4, 5].map((n) => notes.filter((v) => v === n).length) };
      }
      case "nps": {
        const notes = values.filter((value): value is number => typeof value === "number");
        const promoters = notes.filter((v) => v >= 9).length, detractors = notes.filter((v) => v <= 6).length;
        return {
          id: question.id, kind: "nps", label, answered: notes.length, average: moyenne(notes),
          score: notes.length ? Math.round(((promoters - detractors) / notes.length) * 100) : null, promoters, passives: notes.length - promoters - detractors, detractors,
        };
      }
      case "usage": {
        const usages = values.filter((value): value is UsageAnswer => isRecord(value) && typeof value.used === "boolean");
        const notes = usages.filter((u) => u.used && typeof u.rating === "number").map((u) => u.rating as number);
        return { id: question.id, kind: "usage", label, answered: usages.length, used: usages.filter((u) => u.used).length, average: moyenne(notes), counts: [1, 2, 3, 4, 5].map((n) => notes.filter((v) => v === n).length) };
      }
      case "text": {
        const texts = values.filter((value): value is string => typeof value === "string").sort((a, b) => a.localeCompare(b, "fr"));
        return { id: question.id, kind: "text", label, answered: texts.length, texts };
      }
    }
  });
}
