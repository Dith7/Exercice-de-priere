"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { BookIcon, CalendarIcon, GroupIcon, VideoIcon } from "./icons";
import { useT } from "./LocaleProvider";
import { sceneVue, subscribeScenesVues } from "./scenesVues";

// Liens <a> classiques, non <Link> : une navigation complète permet au service worker
// de garder la page en cache pour la consultation hors connexion (F6.4).
// Comme dans une app mobile : les rubriques en onglets, le compte derrière l'avatar en haut à droite.
const LINKS = [
  { href: "/", label: ["Aujourd'hui", "Today"], icon: <BookIcon /> },
  { href: "/calendrier", label: ["Calendrier", "Calendar"], icon: <CalendarIcon /> },
  { href: "/scenes", label: ["Vidéos", "Videos"], icon: <VideoIcon /> },
  { href: "/groupe", label: ["Classement", "Ranking"], icon: <GroupIcon /> },
] as const;

/** `sceneDuJour` : le jour dont la vidéo est en ligne aujourd'hui ; une pastille la signale tant qu'elle n'a pas été ouverte. */
export function BottomNav({ sceneDuJour = null }: { sceneDuJour?: number | null }) {
  const pathname = usePathname();
  const t = useT();
  const vue = useSyncExternalStore(subscribeScenesVues, () => (sceneDuJour === null ? true : sceneVue(sceneDuJour)), () => true);
  return (
    <nav className="navigation" aria-label={t("Navigation principale", "Main navigation")}>
      {LINKS.map((link) => {
        const nouvelle = link.href === "/scenes" && !vue;
        return (
          <a key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
            <span className="navigation-icone">
              {link.icon}
              {nouvelle && <span className="navigation-pastille" />}
            </span>
            {t(link.label[0], link.label[1])}
            {nouvelle && <span className="sr-only">{t(" : nouvelle vidéo du jour", ": new video today")}</span>}
          </a>
        );
      })}
    </nav>
  );
}

const STALE_AFTER_MS = 5 * 60 * 1000;

/** Une app installée peut rester ouverte en arrière-plan : au retour, on recharge le jour et le tableau. */
export function RefreshOnResume() {
  const router = useRouter();
  useEffect(() => {
    let loadedAt = Date.now();
    const onVisibility = () => {
      if (document.visibilityState === "visible" && navigator.onLine && Date.now() - loadedAt > STALE_AFTER_MS) {
        loadedAt = Date.now();
        router.refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [router]);
  return null;
}

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function OfflineBanner() {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const t = useT();
  if (online) return null;
  return (
    <div className="avis-reseau" role="status">
      {t("Hors connexion : dernière version enregistrée, lecture seule.", "Offline: last saved version, read only.")}
    </div>
  );
}
