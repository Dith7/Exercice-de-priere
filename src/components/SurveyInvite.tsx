"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { afterSplashDelay, release, whenFree } from "./attention";
import { useT } from "./LocaleProvider";

const SLOT = "sondage";

/** « Déjà proposé pendant cette ouverture de l'app » : la mémoire de session s'efface quand l'app se ferme. */
function seenThisOpening(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
function markSeen(key: string): void {
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // Sans stockage de session, l'invitation pourra revenir à la page suivante.
  }
}

/**
 * Tant que le membre n'a pas répondu au sondage ouvert, une invitation s'affiche à chaque ouverture de l'app,
 * sur n'importe quelle page sauf pendant une lecture, une formation ou le sondage lui-même.
 */
export function SurveyInvite({ memberId, surveyKey, title, minutes }: { memberId: number; surveyKey: string; title: string; minutes: number }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const busy = pathname.startsWith("/lire") || pathname.startsWith("/formations/") || pathname.startsWith("/sondage");
  const key = `ep-sondage-invite-${surveyKey}-${memberId}`;

  useEffect(() => {
    if (busy || seenThisOpening(key)) return;
    let cancelWait: (() => void) | undefined;
    const timer = setTimeout(() => {
      cancelWait = whenFree(SLOT, () => setOpen(true));
    }, afterSplashDelay());
    return () => {
      clearTimeout(timer);
      cancelWait?.();
    };
  }, [key, busy]);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function onClose() {
    markSeen(key);
    setOpen(false);
    release(SLOT);
  }

  if (!open) return null;
  return (
    <dialog ref={dialog} className="feuille sondage-invitation" aria-labelledby="sondage-invitation-titre" onClose={onClose}>
      <div className="feuille-corps pile">
        <p className="sondage-carte-entete">{t("Votre avis compte", "Your opinion matters")}</p>
        <h2 id="sondage-invitation-titre" className="manche-titre">
          {title}
        </h2>
        <p>
          {t(
            `Acceptez-vous de répondre à quelques questions ? Environ ${minutes} minutes, et c'est anonyme : personne ne saura ce que vous avez répondu.`,
            `Would you answer a few questions? About ${minutes} minutes, and it is anonymous: no one will know what you answered.`,
          )}
        </p>
        <a className="bouton" href="/sondage" onClick={() => markSeen(key)}>
          {t("Oui, je participe", "Yes, I'll take part")}
        </a>
        <form method="dialog" className="pile">
          <button type="submit" className="bouton bouton-secondaire">
            {t("Plus tard", "Later")}
          </button>
        </form>
      </div>
    </dialog>
  );
}
