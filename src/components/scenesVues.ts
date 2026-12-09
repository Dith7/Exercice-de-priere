/**
 * Les vidéos « Parole en Scène » déjà ouvertes sur cet appareil, pour la pastille de l'onglet Vidéos.
 * Simple confort : si le stockage est indisponible, la vidéo est considérée comme vue (pas de pastille qui insiste).
 */
const CLE = (day: number) => `ep-scene-vue-${day}`;
const EVENEMENT = "ep-scene-vue";

export function sceneVue(day: number): boolean {
  try {
    return localStorage.getItem(CLE(day)) === "1";
  } catch {
    return true;
  }
}

export function marquerSceneVue(day: number): void {
  try {
    localStorage.setItem(CLE(day), "1");
  } catch {
    // stockage indisponible : rien à retenir
  }
  window.dispatchEvent(new Event(EVENEMENT));
}

export function subscribeScenesVues(callback: () => void): () => void {
  window.addEventListener(EVENEMENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENEMENT, callback);
    window.removeEventListener("storage", callback);
  };
}
