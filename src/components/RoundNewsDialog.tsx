"use client";

import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { LeagueId, RoundNews } from "@/lib/leagues";
import { afterSplashDelay, readStorage, release, whenFree, writeStorage } from "./attention";
import { ShareIcon } from "./icons";
import { MedalShield } from "./MedalShield";
import { useLocale, useT } from "./LocaleProvider";
import { type ShareCardData, drawShareCard } from "./shareCard";
import { type ShareRequest, ShareSheet } from "./ShareSheet";

const SLOT = "manche";
const CONFETTI_COLORS = ["#f2a91e", "#ffd27a", "#077a72", "#b3bfc5", "#7b8b94", "#03615d"];

/** Gerbe de confettis partant du centre, toujours la même : pas de hasard au rendu. */
export const CONFETTI = Array.from({ length: 30 }, (_, index) => {
  const angle = (index / 30) * Math.PI * 2 + (index % 3) * 0.2;
  const distance = 80 + ((index * 37) % 60);
  return {
    "--dx": `${Math.round(Math.cos(angle) * distance)}px`,
    "--dy": `${Math.round(Math.sin(angle) * distance * 0.8)}px`,
    "--r": `${(index % 2 ? 1 : -1) * (180 + index * 23)}deg`,
    background: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
  } as CSSProperties;
});

/** Clé par membre : sur un téléphone partagé, chacun voit son propre résultat. */
const seenKey = (memberId: number) => `ep-manche-vue-${memberId}`;

/**
 * À la première ouverture d'une manche, sur n'importe quelle page sauf pendant une lecture ou une formation,
 * le résultat de la précédente : une fête pour une montée, un mot sobre sinon.
 */
export function RoundNewsDialog({
  memberId,
  round,
  league,
  previousLeague,
  news,
  share,
  preview,
}: {
  memberId: number;
  round: number;
  league: LeagueId;
  /** Ligue de la manche qui vient de finir : le bouclier se retourne de celle-ci vers la nouvelle. */
  previousLeague: LeagueId;
  news: RoundNews;
  share: { data: ShareCardData; text: string };
  /** Aperçu pour l'organisateur : la fenêtre s'ouvre tout de suite et ne se marque pas comme vue. */
  preview?: { onClose: () => void };
}) {
  const t = useT();
  const locale = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<ShareRequest | null>(null);
  const up = news.result === "up";
  // Rien n'interrompt une lecture ou une formation : la fenêtre attend la page suivante.
  const pathname = usePathname();
  const reading = pathname.startsWith("/lire") || pathname.startsWith("/formations/");

  useEffect(() => {
    if (preview) {
      setOpen(true);
      return;
    }
    if (reading || Number(readStorage(seenKey(memberId)) ?? 0) >= round) return;
    let cancelWait: (() => void) | undefined;
    const timer = setTimeout(() => {
      cancelWait = whenFree(SLOT, () => setOpen(true));
    }, afterSplashDelay());
    return () => {
      clearTimeout(timer);
      cancelWait?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId, round, reading]);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function onClose() {
    setOpen(false);
    if (preview) {
      preview.onClose();
      return;
    }
    writeStorage(seenKey(memberId), String(round));
    release(SLOT);
  }

  function openShare() {
    dialog.current?.close();
    setRequest({
      label: t("Partager ma promotion", "Share my promotion"),
      fileName: "exercice-de-priere-ligue.png",
      text: share.text,
      width: 1080,
      height: 1350,
      draw: () => drawShareCard({ ...share.data, locale }),
    });
  }

  return (
    <>
      {open && (
        <dialog ref={dialog} className="feuille manche" data-resultat={news.result} aria-labelledby="manche-titre" onClose={onClose}>
          <div className="feuille-corps manche-corps">
            <div className="manche-scene">
              {up ? (
                <>
                  <div className="gerbe" aria-hidden="true">
                    {CONFETTI.map((style, index) => (
                      <i key={index} style={style} />
                    ))}
                  </div>
                  <div className="retournement">
                    <div className="retournement-pivot">
                      <div className="retournement-face">
                        <MedalShield league={previousLeague} />
                      </div>
                      <div className="retournement-face retournement-dos">
                        <MedalShield league={league} />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <MedalShield league={league} size={104} />
              )}
            </div>
            <h2 id="manche-titre" className="manche-titre">
              {news.title}
            </h2>
            <p>{news.body}</p>
            {up && (
              <button type="button" className="bouton" onClick={openShare}>
                <ShareIcon />
                {t("Partager ma promotion", "Share my promotion")}
              </button>
            )}
            <form method="dialog" className="pile">
              <button type="submit" className={up ? "bouton bouton-secondaire" : "bouton"}>
                {up ? t("Continuer", "Continue") : t("C'est parti", "Let's go")}
              </button>
            </form>
          </div>
        </dialog>
      )}
      <ShareSheet request={request} onClose={() => setRequest(null)} />
    </>
  );
}
