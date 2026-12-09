"use client";

import { useSyncExternalStore } from "react";
import { useT } from "./LocaleProvider";

type Choix = "auto" | "clair" | "sombre";
const CLE = "ep-theme";
const EVENEMENT = "ep-theme-change";

function lire(): Choix {
  try {
    const v = localStorage.getItem(CLE);
    return v === "clair" || v === "sombre" ? v : "auto";
  } catch {
    return "auto";
  }
}

function abonner(callback: () => void) {
  window.addEventListener(EVENEMENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENEMENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Apparence : automatique (comme le téléphone), clair ou sombre. Retenu sur l'appareil, appliqué sans recharger. */
export function ThemeChoice() {
  const t = useT();
  const courant = useSyncExternalStore(abonner, lire, () => "auto" as Choix);

  function choisir(choix: Choix) {
    try {
      if (choix === "auto") localStorage.removeItem(CLE);
      else localStorage.setItem(CLE, choix);
    } catch {
      // stockage indisponible : le choix vaut pour cette visite seulement
    }
    (window as Window & { __epTheme?: (c: string | null) => void }).__epTheme?.(choix === "auto" ? null : choix);
    window.dispatchEvent(new Event(EVENEMENT));
  }

  const choix: { valeur: Choix; label: string }[] = [
    { valeur: "auto", label: t("Automatique", "Automatic") },
    { valeur: "clair", label: t("Clair", "Light") },
    { valeur: "sombre", label: t("Sombre", "Dark") },
  ];

  return (
    <section className="carte pile" aria-labelledby="apparence-titre">
      <h2 id="apparence-titre" className="titre-section">
        {t("Apparence", "Appearance")}
      </h2>
      <div className="segments segments-trois" role="radiogroup" aria-labelledby="apparence-titre">
        {choix.map((c) => (
          <button key={c.valeur} type="button" role="radio" aria-checked={courant === c.valeur} aria-selected={courant === c.valeur} onClick={() => choisir(c.valeur)}>
            {c.label}
          </button>
        ))}
      </div>
      <p className="discret">
        {courant === "auto"
          ? t("Suit le réglage de votre téléphone : sombre la nuit si votre téléphone l'est.", "Follows your phone's setting: dark at night if your phone is.")
          : t("Ce choix vaut sur cet appareil.", "This choice applies on this device.")}
      </p>
    </section>
  );
}
