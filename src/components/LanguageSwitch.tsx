"use client";

import { useTransition } from "react";
import { changeLocale } from "@/app/langue/actions";
import type { Locale } from "@/lib/i18n";
import { clearPageCache } from "./clearPageCache";
import { useLocale } from "./LocaleProvider";

const CHOICES: { locale: Locale; label: string }[] = [
  { locale: "fr", label: "Français" },
  { locale: "en", label: "English" },
];

/** Français ou anglais : tout l'écran change aussitôt, sans perdre la progression. */
export function LanguageSwitch({ card = true }: { card?: boolean }) {
  const current = useLocale();
  const [pending, startTransition] = useTransition();

  function choose(locale: Locale) {
    if (locale === current || pending) return;
    startTransition(async () => {
      const result = await changeLocale(locale).catch(() => ({ ok: false }));
      if (!result.ok) return;
      // Les pages gardées hors connexion sont dans l'ancienne langue.
      await clearPageCache();
      window.location.reload();
    });
  }

  const segments = (
    <div className="segments" role="radiogroup" aria-label="Langue / Language">
      {CHOICES.map((choice) => (
        <button
          key={choice.locale}
          type="button"
          role="radio"
          aria-checked={choice.locale === current}
          aria-selected={choice.locale === current}
          lang={choice.locale}
          disabled={pending}
          onClick={() => choose(choice.locale)}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );

  if (!card) return segments;
  return (
    <section className="carte pile" aria-label="Langue / Language">
      <h2 className="titre-section">Langue / Language</h2>
      {segments}
    </section>
  );
}
