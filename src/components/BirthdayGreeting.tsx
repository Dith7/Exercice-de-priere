"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BLESSINGS, birthdayGreeting } from "@/lib/birthdays";
import { afterSplashDelay, readStorage, release, whenFree, writeStorage } from "./attention";
import { useLocale, useT } from "./LocaleProvider";
import { CONFETTI } from "./RoundNewsDialog";

const SLOT = "anniversaire";

/** Le jour de son anniversaire, le membre est accueilli une fois par un mot de la famille, sur n'importe quelle page sauf pendant une lecture. */
export function BirthdayGreeting({ memberId, name, year }: { memberId: number; name: string; year: number }) {
  const t = useT();
  const locale = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const reading = pathname.startsWith("/lire") || pathname.startsWith("/formations/");
  const key = `ep-anniversaire-vu-${memberId}`;
  const greeting = birthdayGreeting(name, locale);
  const blessing = BLESSINGS[0];

  useEffect(() => {
    if (reading || Number(readStorage(key) ?? 0) >= year) return;
    let cancelWait: (() => void) | undefined;
    const timer = setTimeout(() => {
      cancelWait = whenFree(SLOT, () => setOpen(true));
    }, afterSplashDelay());
    return () => {
      clearTimeout(timer);
      cancelWait?.();
    };
  }, [key, year, reading]);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function onClose() {
    writeStorage(key, String(year));
    setOpen(false);
    release(SLOT);
  }

  if (!open) return null;
  return (
    <dialog ref={dialog} className="feuille manche" data-resultat="up" aria-labelledby="anniversaire-titre" onClose={onClose}>
      <div className="feuille-corps manche-corps">
        <div className="gerbe" aria-hidden="true">
          {CONFETTI.map((style, index) => (
            <i key={index} style={style} />
          ))}
        </div>
        <div className="anniversaire-gateau" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="120" height="120">
            <circle cx="60" cy="60" r="58" fill="#fdf4df" />
            <path d="M60 22c5 6 5 11 0 14c-5-3-5-8 0-14z" fill="#f2a91e" />
            <rect x="57" y="36" width="6" height="16" rx="2" fill="#03615d" />
            <rect x="28" y="52" width="64" height="20" rx="6" fill="#ffd27a" />
            <path d="M28 64c6 5 10 5 16 0s10-5 16 0 10 5 16 0 10-5 16 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <rect x="22" y="72" width="76" height="24" rx="6" fill="#03615d" />
            <path d="M22 84c7 5 12 5 19 0s12-5 19 0 12 5 19 0 12-5 19 0" fill="none" stroke="#077a72" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <h2 id="anniversaire-titre" className="manche-titre">
          {greeting.title}
        </h2>
        <p>{greeting.body}</p>
        <blockquote className="anniversaire-verset">
          « {blessing.text[locale]} »<cite>{blessing.ref[locale]}</cite>
        </blockquote>
        <form method="dialog" className="pile">
          <button type="submit" className="bouton">
            {t("Merci !", "Thank you!")}
          </button>
        </form>
      </div>
    </dialog>
  );
}
