import { unstable_isUnrecognizedActionError } from "next/navigation";

const RELOAD_KEY = "ep-rechargement-maj";
const RELOAD_GUARD_MS = 60_000;

/**
 * Une page ouverte avant une mise en ligne peut appeler une action que le serveur ne connaît plus.
 * Recharge alors une seule fois par minute, pour ne pas boucler si l'ancienne page revient du cache.
 * Renvoie true quand le rechargement est lancé.
 */
export function reloadIfAppUpdated(error: unknown, beforeReload?: () => void): boolean {
  if (!unstable_isUnrecognizedActionError(error)) return false;
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) ?? 0) < RELOAD_GUARD_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    beforeReload?.();
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
