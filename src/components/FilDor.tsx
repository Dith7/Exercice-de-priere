import { TOTAL_DAYS } from "@/lib/program";
import { ROUND_LENGTH } from "@/lib/leagues";
import type { ReactNode } from "react";
import type { Translate } from "@/lib/i18n";
import { FilBulle, type BulleManche } from "@/components/FilBulle";

/**
 * Le fil d'or : les 45 jours en un seul chemin qui serpente, une manche de 9 jours par rangée.
 * Les jours lus s'allument et se relient en or ; les jours manqués restent un simple pointillé, sans reproche.
 * Au bout de chaque rangée, un médaillon marque la fin de la manche, avec un dessin de ce qu'elle a fait lire.
 */
const PAR_RANG = ROUND_LENGTH + 1; // 9 jours, puis le médaillon
const LARGEUR = 340;
const MARGE = 24;
const PAS_X = (LARGEUR - 2 * MARGE) / (PAR_RANG - 1);
const PAS_Y = 46;
const HAUT = 22;
const MANCHES = Math.ceil(TOTAL_DAYS / ROUND_LENGTH);

/** Une étape du chemin : un jour, ou le médaillon d'une fin de manche. */
type Etape = { type: "jour"; day: number } | { type: "manche"; round: number };
const ETAPES: Etape[] = Array.from({ length: MANCHES }, (_, r) => [
  ...Array.from({ length: ROUND_LENGTH }, (_, i): Etape => ({ type: "jour", day: r * ROUND_LENGTH + i + 1 })),
  { type: "manche", round: r + 1 } as Etape,
]).flat();

function position(index: number): { x: number; y: number } {
  const rang = Math.floor(index / PAR_RANG), col = index % PAR_RANG;
  const x = MARGE + (rang % 2 === 0 ? col : PAR_RANG - 1 - col) * PAS_X;
  return { x, y: HAUT + rang * PAS_Y };
}

/** Le tronçon entre deux étapes qui se suivent : un trait droit, ou un demi-cercle au bout d'une rangée. */
function troncon(index: number): string {
  const a = position(index), b = position(index + 1);
  if (a.y === b.y) return `M${a.x} ${a.y}L${b.x} ${b.y}`;
  const droite = a.x > LARGEUR / 2;
  return `M${a.x} ${a.y}A${PAS_Y / 2} ${PAS_Y / 2} 0 0 ${droite ? 1 : 0} ${b.x} ${b.y}`;
}

const FLAMME = "M0 -9 C-1 -5 4 -4 5.5 0.5 C7 5 4.5 8.5 0 8.5 C-4.5 8.5 -7 5 -5.5 1 C-4.8 -1 -3.6 -2 -3.2 -4 C-2.2 -2.6 -1 -3.2 0 -9 Z";

/**
 * Les dessins des manches, dans un carré de 22 sur 22 centré sur 0.
 * « fil-med-dessin » prend la couleur du dessin ; « fil-med-creux » reprend le fond du médaillon pour les détails évidés.
 */
const POISSON = "M-5.5 0 C-2.6 -3.4 2.8 -3.4 5.8 0 C2.8 3.4 -2.6 3.4 -5.5 0 Z M-5 0 L-8.6 -3 L-7.6 0 L-8.6 3 Z";
const DESSINS: Record<number, ReactNode> = {
  // Manche 1 : les Évangiles, le pain et les deux poissons
  1: (
    <>
      <ellipse cx="0" cy="-4.6" rx="7.4" ry="4.4" className="fil-med-dessin" />
      <path d="M-3.6 -6.6 L-2.2 -3 M0 -7.4 L1.2 -3.4 M3.4 -6.6 L4.4 -3.4" className="fil-med-trait" />
      <path d={POISSON} transform="translate(0.6 2.6) scale(0.92)" className="fil-med-dessin" />
      <circle cx="4.1" cy="2.1" r="0.75" className="fil-med-creux" />
      <path d={POISSON} transform="translate(-0.6 7.2) scale(-0.92 0.92)" className="fil-med-dessin" />
      <circle cx="-4.1" cy="6.7" r="0.75" className="fil-med-creux" />
    </>
  ),
  // Manche 2 : Jean et les Actes, le tombeau vide au matin
  2: (
    <>
      <path d="M-8 -9.5 L-6.6 -7.4 M-11 -5.6 L-8.6 -5 M-4 -11 L-3.8 -8.6" className="fil-med-trait-dessin" />
      <path d="M-10.5 9 C-10.5 0 -6 -6.4 1.4 -6.4 C7.8 -6.4 10.6 -0.6 10.6 9 Z" className="fil-med-dessin" />
      <path d="M-4.2 9 V3 A3.6 3.6 0 0 1 3 3 V9 Z" className="fil-med-creux" />
      <circle cx="7.4" cy="5.2" r="4.6" className="fil-med-dessin fil-med-cerne" />
      <path d="M7.4 1.8 A3.4 3.4 0 0 1 10.6 5.6" className="fil-med-trait" />
      <path d="M-11.5 9.2 H11.5" className="fil-med-trait-dessin" />
    </>
  ),
  // Manche 3 : les voyages de Paul, le navire
  3: (
    <>
      <path d="M0 -10.5 V3" className="fil-med-trait-dessin" />
      <path d="M1.2 -9.6 C7 -7 8.8 -2.4 8 1.8 H1.2 Z" className="fil-med-dessin" />
      <path d="M-1.2 -7.6 V1.8 H-7.4 C-6.4 -1.8 -4.4 -5.2 -1.2 -7.6 Z" className="fil-med-dessin" />
      <path d="M-10.4 3.4 H10.4 L7.4 8.2 H-7.4 Z" className="fil-med-dessin" />
      <path d="M-11.5 10.6 q2.9 -2.1 5.75 0 t5.75 0 t5.75 0 t5.75 0" className="fil-med-trait-dessin" />
    </>
  ),
  // Manche 4 : les lettres de Paul, le bouclier de la foi (Éphésiens 6)
  4: (
    <>
      <path d="M0 -10.5 L8.8 -7.4 V-0.6 C8.8 5 4.8 8.6 0 10.8 C-4.8 8.6 -8.8 5 -8.8 -0.6 V-7.4 Z" className="fil-med-dessin" />
      <path d="M0 -7.6 L6.2 -5.4 V-0.6 C6.2 3.6 3.4 6.2 0 7.9 C-3.4 6.2 -6.2 3.6 -6.2 -0.6 V-5.4 Z" className="fil-med-trait" />
      <path d="M-1.3 -5.6 H1.3 V-2.4 H4.6 V0.2 H1.3 V6 H-1.3 V0.2 H-4.6 V-2.4 H-1.3 Z" className="fil-med-creux" />
    </>
  ),
  // Manche 5 : d'Hébreux à l'Apocalypse, la couronne de vie (Jacques 1.12, Apocalypse 2.10)
  5: (
    <>
      <path d="M-9 5.4 L-10.4 -5 L-4.6 -0.4 L0 -8.4 L4.6 -0.4 L10.4 -5 L9 5.4 Z" className="fil-med-dessin" />
      <path d="M-9.2 6.6 H9.2 V9.8 H-9.2 Z" className="fil-med-dessin" />
      <circle cx="-10.4" cy="-6.2" r="1.7" className="fil-med-dessin" />
      <circle cx="0" cy="-9.8" r="1.7" className="fil-med-dessin" />
      <circle cx="10.4" cy="-6.2" r="1.7" className="fil-med-dessin" />
      <circle cx="0" cy="8.2" r="1.1" className="fil-med-creux" />
      <circle cx="-4.6" cy="8.2" r="0.9" className="fil-med-creux" />
      <circle cx="4.6" cy="8.2" r="0.9" className="fil-med-creux" />
    </>
  ),
};

function titreManche(round: number, t: Translate): string {
  const titres: Record<number, [string, string]> = {
    1: ["les Évangiles, les pains et les poissons", "the Gospels, the loaves and fishes"],
    2: ["Jean et les Actes, le tombeau vide", "John and Acts, the empty tomb"],
    3: ["les voyages de Paul, le navire", "Paul's journeys, the ship"],
    4: ["les lettres de Paul, le bouclier de la foi", "Paul's letters, the shield of faith"],
    5: ["d'Hébreux à l'Apocalypse, la couronne de vie", "Hebrews to Revelation, the crown of life"],
  };
  const [fr, en] = titres[round] ?? ["", ""];
  return t(`Manche ${round} : ${fr}`, `Round ${round}: ${en}`);
}

export function FilDor({ checked, currentDay, finished = false, streak, t }: { checked: ReadonlySet<number>; currentDay: number; finished?: boolean; streak: number; t: Translate }) {
  const hauteur = HAUT * 2 + (MANCHES - 1) * PAS_Y;
  const terminee = (round: number) => finished || currentDay > round * ROUND_LENGTH;
  /** Une étape « allumée » : un jour lu, ou une manche terminée dont le dernier jour a été lu. */
  const allumee = (e: Etape) => (e.type === "jour" ? checked.has(e.day) : terminee(e.round) && checked.has(e.round * ROUND_LENGTH));
  const etatManche = (round: number) => (terminee(round) ? "acquise" : currentDay > (round - 1) * ROUND_LENGTH ? "en-cours" : "avenir");
  /** Ce que dit la bulle d'un médaillon : les jours lus de la manche, ou quand elle commence. */
  const detail = (round: number): string => {
    const premier = (round - 1) * ROUND_LENGTH + 1;
    if (etatManche(round) === "avenir") return t(`Elle commence au jour ${premier}.`, `It starts on day ${premier}.`);
    const lus = Array.from({ length: ROUND_LENGTH }, (_, i) => premier + i).filter((d) => checked.has(d)).length;
    const fin = etatManche(round) === "en-cours" ? t(", pour l'instant", " so far") : "";
    return t(`${lus} jour${lus > 1 ? "s" : ""} lu${lus > 1 ? "s" : ""} sur ${ROUND_LENGTH}${fin}`, `${lus} of ${ROUND_LENGTH} days read${fin}`);
  };
  const bulles: BulleManche[] = ETAPES.flatMap((e, i) => {
    if (e.type !== "manche") return [];
    const { x, y } = position(i);
    return [{ round: e.round, titre: titreManche(e.round, t), detail: detail(e.round), x: (x / LARGEUR) * 100, y: (y / hauteur) * 100 }];
  });
  return (
    <section className="fil" aria-label={t("Mon parcours", "My journey")}>
      <p className="fil-resume">
        <strong>{checked.size}</strong> {t(`jour${checked.size > 1 ? "s" : ""} lu${checked.size > 1 ? "s" : ""} sur ${TOTAL_DAYS}`, `of ${TOTAL_DAYS} days read`)}
        {streak > 0 && <span>{t(`, série de ${streak} jour${streak > 1 ? "s" : ""}`, `, ${streak}-day streak`)}</span>}
      </p>
      <FilBulle bulles={bulles}>
      <svg viewBox={`0 0 ${LARGEUR} ${hauteur}`} className="fil-chemin" role="group" aria-label={t(`${checked.size} jours lus sur ${TOTAL_DAYS}`, `${checked.size} of ${TOTAL_DAYS} days read`)}>
        <defs>
          <radialGradient id="fil-or" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff2c4" />
            <stop offset=".55" stopColor="#f2b93a" />
            <stop offset="1" stopColor="#c7861c" />
          </radialGradient>
        </defs>
        {ETAPES.slice(0, -1).map((e, i) => {
          const lu = allumee(e) && allumee(ETAPES[i + 1]);
          return <path key={`t${i}`} d={troncon(i)} className={lu ? "fil-trait fil-trait-or" : "fil-trait"} />;
        })}
        {ETAPES.map((e, i) => {
          const { x, y } = position(i);
          if (e.type === "manche") {
            const etat = etatManche(e.round);
            return (
              <g key={`m${e.round}`} transform={`translate(${x} ${y})`} className="fil-med" data-etat={etat} data-manche={e.round} role="button" tabIndex={0} aria-label={`${titreManche(e.round, t)}. ${detail(e.round)}`}>
                <circle r="22" className="fil-med-cible" />
                {etat === "acquise" && <circle r="19" className="fil-halo" />}
                <circle r="15.5" className="fil-med-fond" />
                {DESSINS[e.round]}
              </g>
            );
          }
          const { day } = e;
          const lu = checked.has(day);
          const aujourdhui = !finished && day === currentDay;
          const passe = finished || day < currentDay;
          return (
            <g key={day} transform={`translate(${x} ${y})`} className="fil-jour" data-etat={lu ? "lu" : passe ? "manque" : "avenir"}>
              {lu && <circle r="12" className="fil-halo" />}
              {lu ? <circle r="8" fill="url(#fil-or)" /> : passe ? <circle r="6.5" className="fil-manque" /> : <circle r="3.5" className="fil-avenir" />}
              {aujourdhui && (
                <>
                  <circle r="13.5" className="fil-aujourdhui" />
                  {!lu && <path d={FLAMME} className="fil-flamme" />}
                </>
              )}
            </g>
          );
        })}
      </svg>
      </FilBulle>
    </section>
  );
}
