import { statSync } from "node:fs";
import path from "node:path";
import type { Locale } from "./i18n";
import { type ProgramState, lastDueDay } from "./program";

/**
 * « Parole en Scène » : une courte vidéo par jour, qui fait vivre une scène de la lecture.
 * Les fichiers vivent hors du dossier de l'app (VIDEO_DIR sur le serveur), comme la Bible audio :
 * jour-13.mp4 et son image d'attente jour-13.jpg. Une vidéo n'apparaît qu'à partir de son jour.
 */
export type SceneInfo = {
  titre: Record<Locale, string>;
  reference: string;
  /** Durée affichée sur la vignette, « 2 min 52 ». */
  duree: string;
  question: Record<Locale, string>;
};

export const SCENES: Readonly<Record<number, SceneInfo>> = {
  13: {
    titre: { fr: "La Samaritaine", en: "The Samaritan woman" },
    reference: "Jean 4",
    duree: "2 min 50",
    question: {
      fr: "Quelle cruche êtes-vous prêt à laisser au puits aujourd'hui ?",
      en: "Which water jar are you ready to leave at the well today?",
    },
  },
  14: {
    titre: { fr: "L'aveugle-né", en: "The man born blind" },
    reference: "Jean 9",
    duree: "2 min 51",
    question: {
      fr: "Qu'est-ce que Jésus vous a fait voir, que vous ne voyiez pas avant ?",
      en: "What has Jesus helped you see that you did not see before?",
    },
  },
  15: {
    titre: { fr: "La nuit du reniement", en: "The night of the denial" },
    reference: "Jean 18",
    duree: "2 min 29",
    question: {
      fr: "Dans quelle situation avez-vous du mal à dire que vous êtes à lui ?",
      en: "In which situation do you find it hard to say that you belong to him?",
    },
  },
  16: {
    titre: { fr: "Le feu de braises", en: "The charcoal fire" },
    reference: "Jean 21",
    duree: "1 min 48",
    question: {
      fr: "Qu'est-ce que Jésus veut relever en vous aujourd'hui ?",
      en: "What does Jesus want to restore in you today?",
    },
  },
  17: {
    titre: { fr: "Un seul mot", en: "Just one word" },
    reference: "Actes 9",
    duree: "2 min 01",
    question: {
      fr: "Qui pensez-vous trop loin de Dieu pour être changé ?",
      en: "Who do you think is too far from God to be changed?",
    },
  },
  18: {
    titre: { fr: "Impur", en: "Unclean" },
    reference: "Actes 10",
    duree: "1 min 58",
    question: {
      fr: "Qui avez-vous du mal à accueillir ?",
      en: "Who do you find it hard to welcome?",
    },
  },
  19: {
    titre: { fr: "Citoyen romain", en: "Roman citizen" },
    reference: "Actes 16",
    duree: "3 min 05",
    question: {
      fr: "À quoi voit-on que vous appartenez d'abord au ciel ?",
      en: "How can people tell that you belong to heaven first?",
    },
  },
  20: {
    titre: { fr: "La mer fermée", en: "The closed sea" },
    reference: "Actes 27",
    duree: "2 min 50",
    question: {
      fr: "Dans votre tempête, sur quelle parole de Dieu vous appuyez-vous ?",
      en: "In your storm, which word of God are you leaning on?",
    },
  },
  21: {
    titre: { fr: "Meurtrier ou dieu ?", en: "Murderer or god?" },
    reference: "Actes 28",
    duree: "2 min 41",
    question: {
      fr: "Qu'essayez-vous encore de mériter auprès de Dieu ?",
      en: "What are you still trying to earn from God?",
    },
  },
  22: {
    titre: { fr: "Fils adoptif", en: "Adopted son" },
    reference: "Romains 8",
    duree: "2 min 35",
    question: {
      fr: "Qu'est-ce qui vous empêche encore de dire à Dieu : « Père » ?",
      en: "What still keeps you from calling God “Father”?",
    },
  },
  23: {
    titre: { fr: "La branche sauvage", en: "The wild branch" },
    reference: "Romains 11",
    duree: "2 min 22",
    question: {
      fr: "Devant qui vous croyez-vous supérieur ?",
      en: "Who do you feel superior to?",
    },
  },
  24: {
    titre: { fr: "Folie", en: "Foolishness" },
    reference: "1 Corinthiens 1",
    duree: "2 min 08",
    question: {
      fr: "Avez-vous parfois honte de ce que vous croyez ?",
      en: "Are you sometimes ashamed of what you believe?",
    },
  },
  25: {
    titre: { fr: "La couronne qui se fane", en: "The fading crown" },
    reference: "1 Corinthiens 9",
    duree: "1 min 52",
    question: {
      fr: "Pour quelle couronne courez-vous aujourd'hui ?",
      en: "Which crown are you running for today?",
    },
  },
  26: {
    titre: { fr: "Les membres du corps", en: "The members of the body" },
    reference: "1 Corinthiens 12",
    duree: "2 min 07",
    question: {
      fr: "À qui, dans l'Église, pourriez-vous dire : j'ai besoin de toi ?",
      en: "To whom in the Church could you say: I need you?",
    },
  },
  27: {
    titre: { fr: "Le parfum du triomphe", en: "The fragrance of triumph" },
    reference: "2 Corinthiens 2",
    duree: "2 min 54",
    question: {
      fr: "Quel parfum laissez-vous derrière vous ?",
      en: "What fragrance do you leave behind you?",
    },
  },
  28: {
    titre: { fr: "Quarante moins un", en: "Forty less one" },
    reference: "2 Corinthiens 11",
    duree: "2 min 29",
    question: {
      fr: "Quelle faiblesse pourriez-vous confier à Dieu aujourd'hui ?",
      en: "Which weakness could you entrust to God today?",
    },
  },
  29: {
    titre: { fr: "Le pédagogue", en: "The guardian" },
    reference: "Galates 3",
    duree: "2 min 23",
    question: {
      fr: "Vivez-vous votre foi comme une surveillance, ou comme la liberté d'un fils ?",
      en: "Do you live your faith as supervision, or as the freedom of a son?",
    },
  },
  30: {
    titre: { fr: "Le mur", en: "The wall" },
    reference: "Éphésiens 2",
    duree: "2 min 28",
    question: {
      fr: "Quel mur le Christ veut-il renverser entre vous et quelqu'un ?",
      en: "Which wall does Christ want to tear down between you and someone?",
    },
  },
  31: {
    titre: { fr: "Je peux tout", en: "I can do all things" },
    reference: "Philippiens 4",
    duree: "2 min 02",
    question: {
      fr: "Qui pourriez-vous soutenir aujourd'hui, comme les Philippiens ont soutenu Paul ?",
      en: "Who could you support today, as the Philippians supported Paul?",
    },
  },
  32: {
    titre: { fr: "La dette clouée", en: "The debt nailed to the cross" },
    reference: "Colossiens 2",
    duree: "2 min 04",
    question: {
      fr: "Quelle dette continuez-vous de relire, alors que Dieu l'a clouée à la croix ?",
      en: "Which debt do you keep rereading, when God has nailed it to the cross?",
    },
  },
  33: {
    titre: { fr: "Pas comme les autres", en: "Not like the others" },
    reference: "1 Thessaloniciens 4",
    duree: "2 min 33",
    question: {
      fr: "Qui pourriez-vous consoler cette semaine avec l'espérance de la résurrection ?",
      en: "Who could you comfort this week with the hope of the resurrection?",
    },
  },
  34: {
    titre: { fr: "Être un modèle", en: "Being an example" },
    reference: "1 Timothée 4",
    duree: "2 min 38",
    question: {
      fr: "Pour qui pourriez-vous être un exemple cette semaine ?",
      en: "For whom could you be an example this week?",
    },
  },
  35: {
    titre: { fr: "Raviver le don", en: "Rekindle the gift" },
    reference: "2 Timothée 1",
    duree: "2 min 26",
    question: {
      fr: "Quel don de Dieu a besoin d'être ravivé en vous aujourd'hui ?",
      en: "Which gift of God needs to be rekindled in you today?",
    },
  },
  36: {
    titre: { fr: "Comme un frère", en: "As a brother" },
    reference: "Philémon",
    duree: "2 min 38",
    question: {
      fr: "Qui Dieu vous invite-t-il à accueillir comme un frère ?",
      en: "Whom is God inviting you to welcome as a brother?",
    },
  },
  37: {
    titre: { fr: "Le voile déchiré", en: "The torn veil" },
    reference: "Hébreux 10",
    duree: "2 min 19",
    question: {
      fr: "Qu'est-ce qui vous retient encore de vous approcher de Dieu avec assurance ?",
      en: "What still keeps you from drawing near to God with confidence?",
    },
  },
  38: {
    titre: { fr: "Un petit feu", en: "A small fire" },
    reference: "Jacques 3",
    duree: "2 min 36",
    question: {
      fr: "Quelle parole pouvez-vous dire aujourd'hui pour construire plutôt que pour blesser ?",
      en: "What word can you speak today to build up rather than to hurt?",
    },
  },
  39: {
    titre: { fr: "L'or éprouvé par le feu", en: "Gold tested by fire" },
    reference: "1 Pierre 1",
    duree: "3 min 08",
    question: {
      fr: "Quelle épreuve traversez-vous en ce moment, et que Dieu veut-il y purifier ?",
      en: "What trial are you going through right now, and what does God want to purify in it?",
    },
  },
  40: {
    titre: { fr: "Il use de patience", en: "He is patient" },
    reference: "2 Pierre 3",
    duree: "2 min 54",
    question: {
      fr: "Pour qui gardez-vous la lampe allumée, et quel retour Dieu attend-il de vous ?",
      en: "For whom are you keeping the lamp lit, and what return is God waiting for from you?",
    },
  },
  41: {
    titre: { fr: "N'imite pas le mal, mais le bien", en: "Do not imitate evil, but good" },
    reference: "3 Jean",
    duree: "2 min 40",
    question: {
      fr: "Qui pouvez-vous accueillir cette semaine, et où aimez-vous trop la première place ?",
      en: "Whom can you welcome this week, and where do you love the first place too much?",
    },
  },
  42: {
    titre: { fr: "Ton premier amour", en: "Your first love" },
    reference: "Apocalypse 2",
    duree: "2 min 21",
    question: {
      fr: "Qu'est-ce qui nourrissait votre premier amour pour Jésus, et quelle première œuvre pouvez-vous reprendre cette semaine ?",
      en: "What fed your first love for Jesus, and which first work can you take up again this week?",
    },
  },
  43: {
    titre: { fr: "Les prières des saints", en: "The prayers of the saints" },
    reference: "Apocalypse 8",
    duree: "2 min 10",
    question: {
      fr: "Pour qui priez-vous depuis longtemps, et comment pouvez-vous continuer à prier avec confiance ?",
      en: "Who have you been praying for a long time, and how can you keep praying with confidence?",
    },
  },
  44: {
    titre: { fr: "Noël vu du ciel", en: "Christmas seen from heaven" },
    reference: "Apocalypse 12",
    duree: "2 min 27",
    question: {
      fr: "Que représente Noël pour vous, et à qui pouvez-vous raconter cette année pourquoi Jésus est venu ?",
      en: "What does Christmas mean to you, and who can you tell this year why Jesus came?",
    },
  },  45: {
    titre: { fr: "Viens", en: "Come" },
    reference: "Apocalypse 22",
    duree: "4 min 17",
    question: {
      fr: "Jésus vous dit : Viens. Que lui répondez-vous ?",
      en: "Jesus says to you: Come. What is your answer to him?",
    },
  },
};

export const SCENE_FILE_PATTERN = /^jour-(\d{1,2})\.(mp4|jpg)$/;

export function videoDir(): string {
  return process.env.VIDEO_DIR || path.join(process.cwd(), "videos");
}

function version(file: string): string | null {
  try {
    const stat = statSync(path.join(videoDir(), file));
    return stat.isFile() && stat.size > 0 ? Math.round(stat.mtimeMs).toString(36) : null;
  } catch {
    return null;
  }
}

export type Scene = { day: number; titre: string; reference: string; duree: string; question: string; video: string; poster: string | null };

/** La scène d'un jour, si sa vidéo est déposée et que son jour est arrivé. */
export function sceneOfDay(day: number, state: ProgramState, locale: Locale): Scene | null {
  const info = SCENES[day];
  if (!info || day > lastDueDay(state)) return null;
  const v = version(`jour-${day}.mp4`);
  if (!v) return null;
  const p = version(`jour-${day}.jpg`);
  return {
    day,
    titre: info.titre[locale],
    reference: info.reference,
    duree: info.duree,
    question: info.question[locale],
    video: `/video/jour-${day}.mp4?v=${v}`,
    poster: p ? `/video/jour-${day}.jpg?v=${p}` : null,
  };
}

/** Toutes les scènes déjà parues, de la plus récente à la plus ancienne. */
export function pastScenes(state: ProgramState, locale: Locale): Scene[] {
  return Object.keys(SCENES)
    .map(Number)
    .sort((a, b) => b - a)
    .map((day) => sceneOfDay(day, state, locale))
    .filter((scene): scene is Scene => scene !== null);
}
