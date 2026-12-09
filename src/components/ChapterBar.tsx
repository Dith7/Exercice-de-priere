"use client";

import { useEffect, useState } from "react";
import { useT } from "./LocaleProvider";

const TAILLES = [1, 1.12, 1.26, 1.42];
const CLE_TAILLE = "ep-taille-lecture";

function appliquerTaille(index: number) {
  document.documentElement.style.setProperty("--taille-lecture", `${TAILLES[index]}rem`);
}

/**
 * Pendant la lecture, une barre fixe sous l'en-tête : le chapitre en cours, sa place dans le passage du jour,
 * les chapitres voisins, et la taille du texte (mémorisée sur cet appareil).
 */
export function ChapterBar({ chapters }: { chapters: { anchor: string; label: string }[] }) {
  const t = useT();
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(false);
  const [taille, setTaille] = useState(1);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(CLE_TAILLE));
      if (Number.isInteger(saved) && saved >= 0 && saved < TAILLES.length) setTaille(saved);
    } catch {
      // stockage indisponible : taille par défaut
    }
  }, []);

  useEffect(() => {
    appliquerTaille(taille);
    // le texte a changé de hauteur : on recalcule le chapitre en cours
    window.dispatchEvent(new Event("resize"));
  }, [taille]);

  useEffect(() => {
    const articles = chapters.map((chapter) => document.getElementById(chapter.anchor)).filter((el): el is HTMLElement => el !== null);
    if (articles.length === 0) return;
    const update = () => {
      const repere = window.innerHeight * 0.3;
      let index = 0;
      articles.forEach((article, i) => {
        if (article.getBoundingClientRect().top <= repere) index = i;
      });
      setCurrent(index);
      const premier = articles[0].getBoundingClientRect().top, dernier = articles[articles.length - 1].getBoundingClientRect().bottom;
      setVisible(premier < repere && dernier > 120);
    };
    // Une seule mesure par image affichée, même si le défilement envoie plus d'événements.
    let image = 0;
    const planifier = () => {
      if (image) return;
      image = requestAnimationFrame(() => {
        image = 0;
        update();
      });
    };
    update();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
    };
  }, [chapters]);

  function changerTaille(delta: number) {
    const next = Math.min(TAILLES.length - 1, Math.max(0, taille + delta));
    // Garder sa place : le premier verset visible sous la barre reste au même endroit après le changement.
    const repere = Array.from(document.querySelectorAll<HTMLElement>(".verset-lecture")).find((verset) => verset.getBoundingClientRect().bottom > 140);
    const avant = repere?.getBoundingClientRect().top ?? 0;
    appliquerTaille(next);
    if (repere) window.scrollBy(0, repere.getBoundingClientRect().top - avant);
    setTaille(next);
    try {
      localStorage.setItem(CLE_TAILLE, String(next));
    } catch {
      // tant pis : la taille vaut pour cette visite
    }
  }

  const chapter = chapters[current];
  const precedent = current > 0 ? chapters[current - 1] : null;
  const suivant = current < chapters.length - 1 ? chapters[current + 1] : null;
  return (
    <div className="barre-chapitre" data-visible={visible} aria-hidden={!visible}>
      <div className="barre-chapitre-ligne">
        <a className="barre-chapitre-fleche" href={precedent ? `#${precedent.anchor}` : undefined} aria-disabled={!precedent} tabIndex={visible && precedent ? 0 : -1} aria-label={precedent ? t(`Chapitre précédent : ${precedent.label}`, `Previous chapter: ${precedent.label}`) : undefined}>
          ‹
        </a>
        <div className="barre-chapitre-titre">
          <strong>{chapter?.label}</strong>
          {chapters.length > 1 && <span>{t(`${current + 1} sur ${chapters.length}`, `${current + 1} of ${chapters.length}`)}</span>}
        </div>
        <a className="barre-chapitre-fleche" href={suivant ? `#${suivant.anchor}` : undefined} aria-disabled={!suivant} tabIndex={visible && suivant ? 0 : -1} aria-label={suivant ? t(`Chapitre suivant : ${suivant.label}`, `Next chapter: ${suivant.label}`) : undefined}>
          ›
        </a>
        <div className="barre-chapitre-taille" role="group" aria-label={t("Taille du texte", "Text size")}>
          <button type="button" onClick={() => changerTaille(-1)} disabled={taille === 0} tabIndex={visible ? 0 : -1} aria-label={t("Texte plus petit", "Smaller text")}>
            A<small>−</small>
          </button>
          <button type="button" onClick={() => changerTaille(1)} disabled={taille === TAILLES.length - 1} tabIndex={visible ? 0 : -1} aria-label={t("Texte plus grand", "Larger text")}>
            A<small>+</small>
          </button>
        </div>
      </div>
      <div className="barre-chapitre-progres" aria-hidden="true">
        <span style={{ width: `${((current + 1) / chapters.length) * 100}%` }} />
      </div>
    </div>
  );
}
