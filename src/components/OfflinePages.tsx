"use client";

import { useEffect } from "react";

const ALL_PAGES = ["/", "/calendrier", "/groupe", "/reglages", "/installer", "/hors-ligne", "/images/logo.webp", "/images/embleme.webp"];
const PROGRESS_PAGES = ["/", "/calendrier", "/groupe"];
const SESSION_KEY = "ep-pages-enregistrees";
const AFTER_CHECK_DELAY_MS = 3000;

let pendingRefresh: ReturnType<typeof setTimeout> | undefined;

function askWorker(urls: string[]) {
  if (!("serviceWorker" in navigator) || !navigator.onLine) return;
  void navigator.serviceWorker.ready.then((registration) => registration.active?.postMessage({ type: "enregistrer", urls }));
}

/** Après un pointage, les pages gardées hors connexion reflètent la dernière progression. */
export function refreshProgressPages(day: number) {
  clearTimeout(pendingRefresh);
  pendingRefresh = setTimeout(() => askWorker([...PROGRESS_PAGES, `/lire/${day}`]), AFTER_CHECK_DELAY_MS);
}

/** Après un verset surligné ou mis en favori, la copie hors connexion de la page suit. */
export function refreshPages(urls: string[]) {
  clearTimeout(pendingRefresh);
  pendingRefresh = setTimeout(() => askWorker(urls), AFTER_CHECK_DELAY_MS);
}

/** Après une formation marquée comme lue, l'accueil et la liste gardés hors connexion suivent. */
export function refreshFormationPages(formation: number) {
  clearTimeout(pendingRefresh);
  pendingRefresh = setTimeout(() => askWorker(["/", "/formations", `/formations/${formation}`]), AFTER_CHECK_DELAY_MS);
}

/** À l'ouverture de l'app, enregistre les pages principales et la lecture des prochains jours, même pas encore visitées. */
export function OfflinePages({ readingDays, formationPages = [] }: { readingDays: number[]; formationPages?: string[] }) {
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }
    askWorker([...ALL_PAGES, ...formationPages, ...readingDays.map((day) => `/lire/${day}`)]);
    // Une seule demande par session, à l'ouverture.
  }, []);
  return null;
}
