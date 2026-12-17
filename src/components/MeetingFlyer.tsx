"use client";

import { useState } from "react";
import { FLYER_ALT, FLYER_HEIGHT, FLYER_WIDTH, flyerUrl } from "@/lib/rencontre";
import { ShareIcon } from "./icons";
import { useLocale, useT } from "./LocaleProvider";
import { type ShareRequest, ShareSheet } from "./ShareSheet";

/** Le flyer de la rencontre, côté lecteurs : affiché seulement si l'organisateur l'a permis. */
export function MeetingFlyer({ shareText }: { shareText: string }) {
  const t = useT();
  const locale = useLocale() === "en" ? "en" : "fr";
  const [request, setRequest] = useState<ShareRequest | null>(null);
  const file = `flyer-viens-${locale}.jpg`;
  return (
    <section className="carte pile" aria-labelledby="rencontre-flyer-lecteurs">
      <h2 id="rencontre-flyer-lecteurs" className="titre-section">
        {t("Le flyer", "The flyer")}
      </h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="rencontre-flyer" src={flyerUrl(file)} alt={FLYER_ALT[locale]} width={FLYER_WIDTH} height={FLYER_HEIGHT} loading="lazy" />
      <p className="discret">{t("Invitez vos proches : partagez-le sur WhatsApp.", "Invite your friends: share it on WhatsApp.")}</p>
      <button
        type="button"
        className="bouton"
        onClick={() =>
          setRequest({
            label: t("Flyer de la rencontre", "Gathering flyer"),
            fileName: file,
            text: shareText,
            width: FLYER_WIDTH,
            height: FLYER_HEIGHT,
            draw: async () => (await fetch(flyerUrl(file))).blob(),
          })
        }
      >
        <ShareIcon />
        {t("Partager le flyer", "Share the flyer")}
      </button>
      <ShareSheet request={request} onClose={() => setRequest(null)} />
    </section>
  );
}
