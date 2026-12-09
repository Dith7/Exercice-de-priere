/**
 * Installation, visite guidée, conseils et encouragements demandent tous l'attention de la personne.
 * Un seul à la fois peut s'afficher : les autres attendent que la place se libère.
 */
let holder: string | null = null;
const waiting = new Set<() => void>();

export function acquire(name: string): boolean {
  if (holder && holder !== name) return false;
  holder = name;
  return true;
}

export function release(name: string): void {
  if (holder !== name) return;
  holder = null;
  for (const callback of Array.from(waiting)) callback();
}

/** Appelle `show` dès que la place est libre. Renvoie la fonction d'annulation. */
export function whenFree(name: string, show: () => void): () => void {
  const attempt = () => {
    if (!acquire(name)) return;
    waiting.delete(attempt);
    show();
  };
  waiting.add(attempt);
  attempt();
  return () => {
    waiting.delete(attempt);
  };
}

/** Temps à laisser à l'écran d'ouverture avant d'afficher quoi que ce soit. */
export function afterSplashDelay(): number {
  return document.documentElement.classList.contains("sans-ouverture") ? 500 : 2300;
}

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sans stockage local, l'élément pourra simplement réapparaître.
  }
}
