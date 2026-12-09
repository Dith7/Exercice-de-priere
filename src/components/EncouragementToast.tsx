"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { release, whenFree } from "./attention";
import { CloseIcon, FlameIcon } from "./icons";
import { useT } from "./LocaleProvider";

const SLOT = "encouragement";
const SEEN_KEY = "ep-message-vu";
const SCROLL_TRIGGER_PX = 60;
const NO_SCROLL_DELAY_MS = 4000;
const AUTO_HIDE_MS = 12000;

function lastSeen(): number {
  try {
    return Number(localStorage.getItem(SEEN_KEY) ?? 0);
  } catch {
    return 0;
  }
}

/** Le dernier message de l'organisateur apparaît une fois par téléphone, dès que la personne fait défiler la page. */
export function EncouragementToast({ id, body }: { id: number; body: string }) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();
  const reading = pathname.startsWith("/lire") || pathname.startsWith("/formations/");

  useEffect(() => {
    // Rien ne vient interrompre la lecture : le message attendra la page suivante.
    if (reading || lastSeen() >= id) return;

    // Seul un geste de la personne compte : le calendrier défile tout seul jusqu'au jour courant.
    const gestures = ["touchstart", "wheel", "pointerdown", "keydown"] as const;
    let startY: number | null = null;
    const onGesture = () => {
      startY ??= window.scrollY;
    };
    const onScroll = () => {
      if (startY !== null && Math.abs(window.scrollY - startY) > SCROLL_TRIGGER_PX) show();
    };
    const removeListeners = () => {
      window.removeEventListener("scroll", onScroll);
      for (const gesture of gestures) window.removeEventListener(gesture, onGesture);
    };
    let cancelWait: (() => void) | undefined;
    const show = () => {
      removeListeners();
      cancelWait = whenFree(SLOT, () => setVisible(true));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    for (const gesture of gestures) window.addEventListener(gesture, onGesture, { passive: true });

    // Sur une page trop courte pour défiler, le message s'affiche quand même.
    const fallback = setTimeout(() => {
      if (document.documentElement.scrollHeight <= window.innerHeight + SCROLL_TRIGGER_PX) show();
    }, NO_SCROLL_DELAY_MS);

    return () => {
      removeListeners();
      clearTimeout(fallback);
      cancelWait?.();
    };
  }, [id]);

  function dismiss() {
    setVisible(false);
    release(SLOT);
    try {
      localStorage.setItem(SEEN_KEY, String(id));
    } catch {
      // Sans stockage local, le message pourra simplement réapparaître.
    }
  }

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(dismiss, AUTO_HIDE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;
  return (
    <div className="toast" role="status">
      <span className="toast-icone">
        <FlameIcon size={22} />
      </span>
      <div className="toast-texte">
        <strong>{t("Un mot de l'organisateur", "A word from the organiser")}</strong>
        <p>{body}</p>
      </div>
      <button type="button" className="toast-fermer" aria-label={t("Fermer le message", "Close the message")} onClick={dismiss}>
        <CloseIcon />
      </button>
    </div>
  );
}
