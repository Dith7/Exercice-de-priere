"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { declineMeeting } from "@/app/(app)/actions";
import { afterSplashDelay, release, whenFree } from "./attention";
import { useT } from "./LocaleProvider";

const SLOT = "rencontre";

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
 * Tant que les inscriptions sont ouvertes et que le lecteur n'a ni répondu ni dit qu'il ne viendrait pas,
 * l'invitation s'affiche à chaque ouverture de l'app, sauf pendant une lecture, une formation ou sur la page d'inscription.
 */
export function MeetingInvite({ memberId, when, place }: { memberId: number; when: string; place: string }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const pathname = usePathname();
  const busy = pathname.startsWith("/lire") || pathname.startsWith("/formations/") || pathname.startsWith("/rencontre") || pathname.startsWith("/sondage") || pathname.startsWith("/admin");
  const key = `ep-rencontre-invite-${memberId}`;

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

  function decline() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await declineMeeting("absent");
        if (result.ok) dialog.current?.close();
        else setError(t(result.error, "Your answer could not be saved. Try again."));
      } catch {
        setError(t("Pas de connexion. Réessayez.", "No connection. Try again."));
      }
    });
  }

  if (!open) return null;
  return (
    <dialog ref={dialog} className="feuille rencontre-invitation" aria-labelledby="rencontre-invitation-titre" onClose={onClose}>
      <img className="rencontre-banniere" src="/images/rencontre-banniere.webp" alt="" width={720} height={400} />
      <div className="feuille-corps pile">
        <p className="rencontre-surtitre">{t("Rencontre de clôture", "Closing gathering")}</p>
        <h2 id="rencontre-invitation-titre" className="rencontre-titre">
          « Viens ! »
        </h2>
        <p>
          {t(
            "Quarante-cinq jours dans la Parole : ça se fête ! Voulez-vous nous rejoindre pour célébrer la fin du programme ?",
            "Forty-five days in the Word: let's celebrate! Would you like to join us to celebrate the end of the programme?",
          )}
        </p>
        <ul className="rencontre-infos">
          <li>
            <span aria-hidden="true">📅</span> {when}
          </li>
          <li>
            <span aria-hidden="true">📍</span> {place}
          </li>
        </ul>
        <a className="bouton" href="/rencontre" onClick={() => markSeen(key)}>
          {t("Je m'inscris", "Count me in")}
        </a>
        <form method="dialog" className="pile">
          <button type="submit" className="bouton bouton-secondaire">
            {t("Plus tard", "Later")}
          </button>
        </form>
        <button type="button" className="bouton-texte" onClick={decline} disabled={pending}>
          {pending ? t("Un instant…", "One moment…") : t("Je ne pourrai pas venir", "I won't be able to come")}
        </button>
        {error && (
          <p className="alerte" role="alert">
            {error}
          </p>
        )}
      </div>
    </dialog>
  );
}
