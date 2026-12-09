"use client";

import { useState } from "react";
import type { VerseOfDay } from "@/lib/verseOfDay";
import { verseShareText } from "@/lib/verses";
import { ShareIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { type ShareRequest, ShareSheet } from "./ShareSheet";
import { drawVerseCard } from "./verseCard";

export function VerseOfDayCard({ verse }: { verse: VerseOfDay }) {
  const locale = useLocale();
  const en = locale === "en";
  const [share, setShare] = useState<ShareRequest | null>(null);

  return (
    <section className="verset-du-jour" aria-label={en ? "Verse of the day" : "Verset du jour"}>
      <p className="verset-du-jour-eti">{en ? "Verse of the day" : "Verset du jour"}</p>
      <blockquote>{verse.text}</blockquote>
      <div className="verset-du-jour-pied">
        <a href={verse.href}>{verse.reference}</a>
        <button
          type="button"
          className="bouton-texte"
          onClick={() =>
            setShare({
              label: en ? `Share ${verse.reference}` : `Partager ${verse.reference}`,
              fileName: "exercice-de-priere-verset-du-jour.png",
              text: verseShareText([verse.text], verse.reference, locale),
              width: 1080,
              height: 1350,
              draw: () => drawVerseCard({ text: verse.text, reference: verse.reference, locale }),
            })
          }
        >
          <ShareIcon />
          {en ? "Share" : "Partager"}
        </button>
      </div>
      <ShareSheet request={share} onClose={() => setShare(null)} />
    </section>
  );
}
