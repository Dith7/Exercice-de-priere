import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { db } from "./db";
import { members } from "./db/schema";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale, isLocale, translator } from "./i18n";
import { getCurrentMember } from "./session";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * La langue de l'écran : celle du compte, sinon celle choisie sur ce téléphone, sinon celle du téléphone.
 * Le français reste la langue par défaut.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const member = await getCurrentMember();
  if (member?.locale && isLocale(member.locale)) return member.locale;
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  const accepted = (await headers()).get("accept-language") ?? "";
  const first = accepted.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("en") ? "en" : DEFAULT_LOCALE;
});

export async function getT() {
  return translator(await getLocale());
}

export async function rememberLocale(locale: Locale): Promise<void> {
  (await cookies()).set(LOCALE_COOKIE, locale, { sameSite: "lax", path: "/", maxAge: COOKIE_MAX_AGE, secure: process.env.NODE_ENV === "production" });
}

/** Enregistre le choix sur le compte (pour les notifications) et sur le téléphone. */
export async function saveLocale(memberId: number | null, locale: Locale): Promise<void> {
  if (memberId !== null) await db.update(members).set({ locale }).where(eq(members.id, memberId));
  await rememberLocale(locale);
}
