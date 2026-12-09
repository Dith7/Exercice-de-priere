"use client";

import { useEffect } from "react";

/** Élément touché, puis élément qui tourne et sens de rotation. */
const SPINS: ReadonlyArray<{ on: string; target?: string; className: string }> = [
  { on: ".bouton-lu", className: "tourne-y" },
  { on: ".bouton", className: "tourne-x" },
  { on: ".case-jour", target: ".case-jour-carre", className: "tourne-z" },
  { on: ".navigation a", target: ".navigation-icone svg", className: "tourne-z" },
  { on: ".onglet", target: "svg, .onglet-tous", className: "tourne-y" },
  { on: ".ressource", target: ".pastille-icone", className: "tourne-y" },
  { on: ".entete-compte", target: ".avatar", className: "tourne-y" },
  { on: ".filtre", className: "tourne-x" },
  { on: ".invitation-action", className: "tourne-x" },
  { on: ".visite-suivant", className: "tourne-x" },
];

const RIPPLE_ON = ".bouton, .bouton-lu, .filtre, .onglet, .ressource, .avis-lien, .segments button, .conseil-oui";
const SPIN_MS = 750;
const RIPPLE_MS = 600;

/** Effets au toucher, pour toute l'app : une onde, et une rotation complète des boutons. */
export function TouchEffects() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function onPointerDown(event: PointerEvent) {
      const element = (event.target as Element).closest?.<HTMLElement>(RIPPLE_ON);
      if (!element) return;
      const box = element.getBoundingClientRect();
      element.style.setProperty("--onde-x", `${event.clientX - box.left}px`);
      element.style.setProperty("--onde-y", `${event.clientY - box.top}px`);
      element.classList.remove("ondule");
      void element.offsetWidth; // Relance l'animation si elle était déjà en cours.
      element.classList.add("ondule");
      setTimeout(() => element.classList.remove("ondule"), RIPPLE_MS);
    }

    function onClick(event: MouseEvent) {
      const origin = event.target as Element;
      for (const spin of SPINS) {
        const host = origin.closest?.<HTMLElement>(spin.on);
        if (!host) continue;
        const targets = spin.target ? Array.from(host.querySelectorAll<HTMLElement>(spin.target)) : [host];
        for (const target of targets) {
          target.classList.remove(spin.className);
          void target.getBoundingClientRect();
          target.classList.add(spin.className);
          setTimeout(() => target.classList.remove(spin.className), SPIN_MS);
        }
        return;
      }
    }

    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
