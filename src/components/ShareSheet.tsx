"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon, ShareIcon } from "./icons";
import { useT } from "./LocaleProvider";

export type ShareRequest = {
  /** Nom de la feuille, lu par les lecteurs d'écran. */
  label: string;
  fileName: string;
  /** Texte envoyé avec l'image, ou seul si l'image ne peut pas être partagée. */
  text: string;
  width: number;
  height: number;
  draw: () => Promise<Blob>;
};

/** Feuille de partage d'une image : partage direct si le téléphone le permet, sinon enregistrement ou texte WhatsApp. */
export function ShareSheet({ request, onClose }: { request: ShareRequest | null; onClose: () => void }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState<{ url: string; file: File; canShare: boolean } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    if (!request) return;
    let cancelled = false;
    let url: string | null = null;
    dialog.current?.showModal();
    setFailed(null);
    setImage(null);
    // L'image est prête avant le geste de partage : iPhone exige que le partage suive immédiatement un toucher.
    request
      .draw()
      .then((blob) => {
        if (cancelled) return;
        const file = new File([blob], request.fileName, { type: blob.type || "image/png" });
        url = URL.createObjectURL(blob);
        setImage({ url, file, canShare: Boolean(navigator.canShare?.({ files: [file] })) });
      })
      .catch((error: unknown) => {
        console.error("Image à partager non créée :", error);
        if (!cancelled) setFailed(error instanceof Error ? error.message || error.name : String(error));
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [request]);

  async function share() {
    if (!image || !request) return;
    try {
      await navigator.share({ files: [image.file], text: request.text });
    } catch {
      // Partage annulé : l'image reste affichée, et peut être enregistrée.
    }
  }

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="feuille"
      aria-label={request?.label}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && close()}
    >
      {request && (
        <div className="feuille-corps">
          <button type="button" className="feuille-fermer" aria-label={t("Fermer", "Close")} onClick={close}>
            <CloseIcon />
          </button>

          {image ? (
            <img className="feuille-image" src={image.url} alt={request.text} width={request.width} height={request.height} />
          ) : (
            <div className="feuille-attente">
              {failed ? (
                <span>
                  {t("L'image n'a pas pu être créée.", "The image could not be created.")}
                  <small className="feuille-detail">
                    {t("Détail", "Detail")} : {failed}
                  </small>
                </span>
              ) : (
                t("Préparation de votre image…", "Preparing your image…")
              )}
            </div>
          )}

          {image?.canShare && (
            <button type="button" className="bouton" onClick={share}>
              <ShareIcon />
              {t("Partager l'image", "Share the image")}
            </button>
          )}
          {image && (
            <a className={image.canShare ? "bouton bouton-secondaire" : "bouton"} href={image.url} download={request.fileName}>
              {t("Enregistrer l'image", "Save the image")}
            </a>
          )}
          {(failed || (image && !image.canShare)) && (
            <a
              className="bouton bouton-secondaire"
              href={`https://wa.me/?text=${encodeURIComponent(request.text)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Envoyer le texte sur WhatsApp", "Send the text on WhatsApp")}
            </a>
          )}
        </div>
      )}
    </dialog>
  );
}
