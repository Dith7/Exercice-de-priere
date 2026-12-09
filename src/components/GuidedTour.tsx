"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { afterSplashDelay, readStorage, release, whenFree, writeStorage } from "./attention";
import { useLocale, useT } from "./LocaleProvider";

const SLOT = "visite";
export const TOUR_DONE_KEY = "ep-visite-faite";
export const TOUR_REPLAY_EVENT = "ep-revoir-visite";

const STEPS_BY_LOCALE = {
  fr: [
    { href: "/", title: "Aujourd'hui", text: "Le passage du jour, à lire ici, et le bouton pour dire que vous l'avez lu." },
    { href: "/calendrier", title: "Calendrier", text: "Les 45 jours du programme. Touchez un passage pour le lire, cochez un jour en retard ou en avance." },
    { href: "/scenes", title: "Vidéos", text: "Parole en Scène : chaque jour, une courte vidéo sur la lecture, et toutes les précédentes." },
    { href: "/groupe", title: "Classement", text: "Votre ligue, et l'avancée des autres lecteurs." },
    { href: "/reglages", cible: ".entete-menu", title: "Le menu", text: "En haut à droite : vos versets, les formations, les réglages, les ressources et la déconnexion." },
  ],
  en: [
    { href: "/", title: "Today", text: "Today's passage, to read here, and the button to say you have read it." },
    { href: "/calendrier", title: "Calendar", text: "The 45 days of the programme. Tap a passage to read it, tick a day late or ahead." },
    { href: "/scenes", title: "Videos", text: "Parole en Scène: a short video on the reading every day, and all the previous ones." },
    { href: "/groupe", title: "Ranking", text: "Your league, and how the other readers are doing." },
    { href: "/reglages", cible: ".entete-menu", title: "The menu", text: "Top right: your verses, the trainings, settings, resources and logging out." },
  ],
};
type Step = { href: string; title: string; text: string; cible?: string };
const STEPS: Step[] = STEPS_BY_LOCALE.fr;
const cibleDe = (step: Step) => step.cible ?? `.navigation a[href="${step.href}"]`;

/** Avant le lancement, rien n'est encore à cocher. */
const BEFORE_START_TEXTS: Record<"fr" | "en", Record<string, string>> = {
  fr: {
    "/": "Le compte à rebours et le premier passage, déjà à lire. Dès le lancement, vous direz ici que vous l'avez lu.",
    "/calendrier": "Les 45 jours du programme. Touchez un passage pour le lire. Les jours se cocheront à partir du lancement.",
    "/groupe": "Les autres lecteurs inscrits. Les ligues démarrent avec le programme.",
  },
  en: {
    "/": "The countdown and the first passage, already available. From launch day, you will say here that you have read it.",
    "/calendrier": "The 45 days of the programme. Tap a passage to read it. Days can be ticked from launch day.",
    "/groupe": "The other registered readers. Leagues start with the programme.",
  },
};

/** Démonstration guidée des onglets et du menu, proposée une fois puis disponible dans le menu. */
export function GuidedTour({ beforeStart }: { beforeStart: boolean }) {
  const locale = useLocale();
  const t = useT();
  const steps = STEPS_BY_LOCALE[locale];
  const [step, setStep] = useState<number | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const primary = useRef<HTMLButtonElement>(null);

  const finish = useCallback(() => {
    writeStorage(TOUR_DONE_KEY, "1");
    setStep(null);
    release(SLOT);
  }, []);

  useEffect(() => {
    let cancelWait: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!readStorage(TOUR_DONE_KEY)) {
      timer = setTimeout(() => {
        cancelWait = whenFree(SLOT, () => setStep(0));
      }, afterSplashDelay());
    }
    const replay = () => {
      cancelWait?.();
      cancelWait = whenFree(SLOT, () => setStep(0));
    };
    window.addEventListener(TOUR_REPLAY_EVENT, replay);
    return () => {
      clearTimeout(timer);
      cancelWait?.();
      window.removeEventListener(TOUR_REPLAY_EVENT, replay);
    };
  }, []);

  useEffect(() => {
    if (step === null) return;
    const measure = () => {
      const target = document.querySelector(cibleDe(STEPS[step]));
      if (target) setRect(target.getBoundingClientRect());
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
    };
    measure();
    primary.current?.focus();
    window.addEventListener("resize", measure);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", onKey);
    };
  }, [step, finish]);

  if (step === null || !rect) return null;
  const current = steps[step];
  const last = step === steps.length - 1;
  // L'avatar est en haut de l'écran : la bulle se place alors dessous, et non au-dessus de la barre du bas.
  const enHaut = rect.top < window.innerHeight / 2;
  const bulle = enHaut ? { top: rect.bottom + 22, bottom: "auto" } : undefined;
  const fleche = enHaut ? { left: rect.left + rect.width / 2, top: rect.bottom + 14, bottom: "auto" } : { left: rect.left + rect.width / 2 };

  return (
    <div className="visite" role="dialog" aria-modal="true" aria-label={t("Visite guidée de l'application", "Guided tour of the app")}>
      <div className="visite-trou" style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }} />
      <span className="visite-fleche" style={fleche} />
      <div className="visite-bulle" key={step} style={bulle}>
        <strong>{current.title}</strong>
        <p>{(beforeStart && BEFORE_START_TEXTS[locale][current.href]) || current.text}</p>
        <div className="visite-actions">
          <span className="visite-points" aria-label={t(`Étape ${step + 1} sur ${steps.length}`, `Step ${step + 1} of ${steps.length}`)}>
            {steps.map((item, index) => (
              <i key={item.href} data-actif={index === step} />
            ))}
          </span>
          {!last && (
            <button type="button" className="lien-bouton" onClick={finish}>
              {t("Passer", "Skip")}
            </button>
          )}
          <button ref={primary} type="button" className="visite-suivant" onClick={() => (last ? finish() : setStep(step + 1))}>
            {last ? t("C'est parti", "Let's go") : t("Suivant", "Next")}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ReplayTourButton() {
  const t = useT();
  return (
    <button type="button" className="bouton bouton-secondaire" onClick={() => window.dispatchEvent(new Event(TOUR_REPLAY_EVENT))}>
      {t("Revoir la visite guidée", "Replay the guided tour")}
    </button>
  );
}
