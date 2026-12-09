"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { readStorage, release, whenFree, writeStorage } from "./attention";
import { TOUR_DONE_KEY } from "./GuidedTour";
import { CloseIcon } from "./icons";
import { useT } from "./LocaleProvider";

const SLOT = "conseil";
const NEXT_KEY = "ep-conseil-prochain";
const FIRST_DELAY_MS = 25_000;
const BETWEEN_MS = 3 * 60_000;
const LATER_MS = 24 * 60 * 60_000;
const AUTO_HIDE_MS = 15_000;

export type Tip = { id: string; title: string; text: string; action: string; href: string; download?: boolean };

function tipKey(id: string): string {
  return `ep-conseil-${id}`;
}

function nextTip(tips: Tip[]): Tip | undefined {
  const now = Date.now();
  return tips.find((tip) => {
    const until = readStorage(tipKey(tip.id));
    return until === null || (until !== "fait" && Number(until) < now);
  });
}

/** Petites propositions à intervalle : calendrier à imprimer, communauté, Bible numérique. */
export function TimedTips({ tips }: { tips: Tip[] }) {
  const t = useT();
  const [tip, setTip] = useState<Tip | null>(null);
  const pathname = usePathname();
  const reading = pathname.startsWith("/lire") || pathname.startsWith("/formations/");

  useEffect(() => {
    // Rien ne vient interrompre la lecture.
    if (reading || !nextTip(tips)) return;
    let cancelWait: (() => void) | undefined;
    const stored = Number(readStorage(NEXT_KEY) ?? 0);
    const due = stored || Date.now() + FIRST_DELAY_MS;
    if (!stored) writeStorage(NEXT_KEY, String(due));

    const timer = setTimeout(() => {
      cancelWait = whenFree(SLOT, () => {
        const candidate = readStorage(TOUR_DONE_KEY) ? nextTip(tips) : undefined;
        if (!candidate) {
          release(SLOT);
          return;
        }
        writeStorage(NEXT_KEY, String(Date.now() + BETWEEN_MS));
        setTip(candidate);
      });
    }, Math.max(0, due - Date.now()));

    return () => {
      clearTimeout(timer);
      cancelWait?.();
    };
  }, [tips, reading]);

  useEffect(() => {
    if (!tip) return;
    const timer = setTimeout(() => close(tip, String(Date.now() + LATER_MS)), AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [tip]);

  function close(current: Tip, value: string) {
    writeStorage(tipKey(current.id), value);
    setTip(null);
    release(SLOT);
  }

  if (!tip) return null;
  return (
    <div className="toast conseil" role="status">
      <div className="toast-texte">
        <strong>{tip.title}</strong>
        <p>{tip.text}</p>
        <div className="conseil-actions">
          <a
            className="conseil-oui"
            href={tip.href}
            onClick={() => close(tip, "fait")}
            {...(tip.download ? { download: true } : { target: "_blank", rel: "noopener noreferrer" })}
          >
            {tip.action}
          </a>
          <button type="button" className="lien-bouton" onClick={() => close(tip, String(Date.now() + LATER_MS))}>
            Plus tard
          </button>
        </div>
      </div>
      <button type="button" className="toast-fermer" aria-label={t("Ne plus proposer", "Don't show again")} onClick={() => close(tip, "fait")}>
        <CloseIcon />
      </button>
    </div>
  );
}
