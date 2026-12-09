"use client";

import { type ReactNode, createContext, useContext } from "react";
import { type Locale, type Translate, translator } from "@/lib/i18n";
import { localizeMessage } from "@/lib/messages";

const LocaleContext = createContext<Locale>("fr");

/** La langue choisie, transmise une fois par la mise en page à tous les composants du navigateur. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** t("Lire le passage", "Read the passage") */
export function useT(): Translate {
  return translator(useLocale());
}

/** Traduit un message d'erreur venu du serveur. */
export function useLocalizeError(): (message: string) => string {
  const locale = useLocale();
  return (message) => localizeMessage(message, locale);
}
