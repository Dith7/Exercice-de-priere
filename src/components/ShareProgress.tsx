"use client";

import { useState } from "react";
import { ShareIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { type ShareCardData, drawShareCard } from "./shareCard";
import { type ShareRequest, ShareSheet } from "./ShareSheet";

export function ShareProgress({ data, text }: { data: ShareCardData; text: string }) {
  const locale = useLocale();
  const label = locale === "en" ? "Share my progress" : "Partager ma progression";
  const [request, setRequest] = useState<ShareRequest | null>(null);

  function open() {
    setRequest({
      label,
      fileName: "exercice-de-priere-progression.png",
      text,
      width: 1080,
      height: 1350,
      draw: () => drawShareCard({ ...data, locale }),
    });
  }

  return (
    <>
      <button type="button" className="bouton bouton-secondaire" onClick={open}>
        <ShareIcon />
        {label}
      </button>
      <ShareSheet request={request} onClose={() => setRequest(null)} />
    </>
  );
}
