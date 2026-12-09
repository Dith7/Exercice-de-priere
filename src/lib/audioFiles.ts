import { statSync } from "node:fs";
import path from "node:path";
import { audioFileName } from "./audio";
import type { Locale } from "./i18n";

/**
 * Les fichiers audio vivent hors du dossier de l'app (AUDIO_DIR sur le serveur), pour qu'une mise à jour
 * ne les efface jamais. En local, le dossier « audio » du projet, ignoré par Git.
 */
export function audioDir(): string {
  return process.env.AUDIO_DIR || path.join(process.cwd(), "audio");
}

export function audioPath(locale: Locale, file: string): string {
  return path.join(audioDir(), locale, file);
}

/** L'adresse du son d'un chapitre s'il est déjà produit ; la date du fichier évite de garder une ancienne version en cache. */
export function chapterAudioUrl(locale: Locale, book: string, chapter: number): string | null {
  const file = audioFileName(book, chapter);
  if (!file) return null;
  try {
    const stat = statSync(audioPath(locale, file));
    if (!stat.isFile() || stat.size === 0) return null;
    return `/audio/${locale}/${file}?v=${Math.round(stat.mtimeMs).toString(36)}`;
  } catch {
    return null;
  }
}
