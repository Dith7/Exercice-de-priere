"use server";

import { revalidatePath } from "next/cache";
import { isLocale } from "@/lib/i18n";
import { saveLocale } from "@/lib/locale";
import { getCurrentMember } from "@/lib/session";

/** Change la langue de l'app : sur le compte s'il y en a un, et sur ce téléphone dans tous les cas. */
export async function changeLocale(locale: unknown): Promise<{ ok: boolean }> {
  if (!isLocale(locale)) return { ok: false };
  const member = await getCurrentMember();
  await saveLocale(member?.id ?? null, locale);
  revalidatePath("/", "layout");
  return { ok: true };
}
