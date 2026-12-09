"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type BulleManche = { round: number; titre: string; detail: string; x: number; y: number };

/**
 * Rend les médaillons du fil d'or « touchables » : un toucher (ou Entrée) ouvre une petite bulle
 * avec le nom de la manche et ce qui a été lu. Un autre toucher, ailleurs, ou Échap la referme.
 * Les positions x et y sont en pourcentage du dessin.
 */
export function FilBulle({ bulles, children }: { bulles: BulleManche[]; children: ReactNode }) {
  const [ouverte, setOuverte] = useState<number | null>(null);
  const zone = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ouverte === null) return;
    const fermer = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e instanceof PointerEvent && (e.target as Element | null)?.closest("[data-manche]")) return;
      setOuverte(null);
    };
    document.addEventListener("pointerdown", fermer);
    document.addEventListener("keydown", fermer);
    return () => {
      document.removeEventListener("pointerdown", fermer);
      document.removeEventListener("keydown", fermer);
    };
  }, [ouverte]);

  const choisir = (target: EventTarget | null) => {
    const el = (target as Element | null)?.closest("[data-manche]");
    if (!el || !zone.current?.contains(el)) return false;
    const round = Number(el.getAttribute("data-manche"));
    setOuverte((o) => (o === round ? null : round));
    return true;
  };

  const bulle = bulles.find((b) => b.round === ouverte);
  // La bulle s'ouvre sous le médaillon, ou au-dessus pour la dernière rangée, et reste dans la largeur.
  const dessous = bulle ? bulle.y < 70 : true;
  return (
    <div
      ref={zone}
      className="fil-zone"
      onClick={(e) => choisir(e.target)}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && choisir(e.target)) e.preventDefault();
      }}
    >
      {children}
      {bulle && (
        <div
          className="fil-bulle"
          role="status"
          data-cote={bulle.x > 50 ? "droite" : "gauche"}
          data-dessous={dessous ? "oui" : "non"}
          style={{ left: `${bulle.x}%`, top: `${bulle.y}%` }}
        >
          <strong>{bulle.titre}</strong>
          <span>{bulle.detail}</span>
        </div>
      )}
    </div>
  );
}
