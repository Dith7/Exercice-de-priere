import { type Locale } from "./i18n";
import { parsePassage } from "./passages";

/** Les 27 livres du Nouveau Testament, rangés comme dans la Bible, avec leur abréviation usuelle. */
export const GROUPES_NT = [
  { id: "evangiles", fr: "Les Évangiles", en: "The Gospels", livres: ["Matthieu", "Marc", "Luc", "Jean"] },
  { id: "actes", fr: "Les Actes des apôtres", en: "The Acts of the Apostles", livres: ["Actes"] },
  {
    id: "paul",
    fr: "Les lettres de Paul",
    en: "Paul's letters",
    livres: ["Romains", "1 Corinthiens", "2 Corinthiens", "Galates", "Éphésiens", "Philippiens", "Colossiens", "1 Thessaloniciens", "2 Thessaloniciens", "1 Timothée", "2 Timothée", "Tite", "Philémon"],
  },
  { id: "lettres", fr: "Hébreux et les autres lettres", en: "Hebrews and the other letters", livres: ["Hébreux", "Jacques", "1 Pierre", "2 Pierre", "1 Jean", "2 Jean", "3 Jean", "Jude"] },
  { id: "apocalypse", fr: "L'Apocalypse", en: "Revelation", livres: ["Apocalypse"] },
] as const;

const ABREGES: Record<string, { fr: string; en: string }> = {
  Matthieu: { fr: "Mt", en: "Mt" }, Marc: { fr: "Mc", en: "Mk" }, Luc: { fr: "Lc", en: "Lk" }, Jean: { fr: "Jn", en: "Jn" },
  Actes: { fr: "Ac", en: "Ac" }, Romains: { fr: "Rm", en: "Rom" }, "1 Corinthiens": { fr: "1 Co", en: "1 Co" }, "2 Corinthiens": { fr: "2 Co", en: "2 Co" },
  Galates: { fr: "Ga", en: "Gal" }, Éphésiens: { fr: "Ep", en: "Eph" }, Philippiens: { fr: "Ph", en: "Php" }, Colossiens: { fr: "Col", en: "Col" },
  "1 Thessaloniciens": { fr: "1 Th", en: "1 Th" }, "2 Thessaloniciens": { fr: "2 Th", en: "2 Th" }, "1 Timothée": { fr: "1 Tm", en: "1 Ti" }, "2 Timothée": { fr: "2 Tm", en: "2 Ti" },
  Tite: { fr: "Tt", en: "Tit" }, Philémon: { fr: "Phm", en: "Phm" }, Hébreux: { fr: "Hé", en: "Heb" }, Jacques: { fr: "Jc", en: "Jas" },
  "1 Pierre": { fr: "1 P", en: "1 Pe" }, "2 Pierre": { fr: "2 P", en: "2 Pe" }, "1 Jean": { fr: "1 Jn", en: "1 Jn" }, "2 Jean": { fr: "2 Jn", en: "2 Jn" },
  "3 Jean": { fr: "3 Jn", en: "3 Jn" }, Jude: { fr: "Jude", en: "Jude" }, Apocalypse: { fr: "Ap", en: "Rev" },
};

export const abrege = (book: string, locale: Locale) => ABREGES[book]?.[locale] ?? book;
export const ancreLivre = (book: string) => `livre-${book.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-").toLowerCase()}`;

type Lecture = { day: number; passage: string };

/** Le livre par lequel commence la lecture d'un jour : c'est sous lui que le jour est rangé. */
export const livreDuJour = (reading: Lecture) => parsePassage(reading.passage)[0].book;

/** Pour chaque livre : ses jours de lecture et son nombre de chapitres. */
export function livres(readings: readonly Lecture[]) {
  const map = new Map<string, { jours: number[]; chapitres: number }>();
  for (const reading of readings) {
    for (const ref of parsePassage(reading.passage)) {
      const item = map.get(ref.book) ?? { jours: [], chapitres: 0 };
      if (!item.jours.includes(reading.day)) item.jours.push(reading.day);
      item.chapitres = Math.max(item.chapitres, ref.chapter);
      map.set(ref.book, item);
    }
  }
  return map;
}

/** Les jours rangés par livre de départ, et les livres rangés par groupe. */
export function tableDesMatieres<T extends Lecture>(readings: readonly T[]) {
  const parLivre = new Map<string, T[]>();
  for (const reading of readings) {
    const book = livreDuJour(reading);
    parLivre.set(book, [...(parLivre.get(book) ?? []), reading]);
  }
  return GROUPES_NT.map((groupe) => ({
    ...groupe,
    sections: groupe.livres.filter((book) => parLivre.has(book)).map((book) => ({ book, jours: parLivre.get(book)! })),
  })).filter((groupe) => groupe.sections.length > 0);
}
