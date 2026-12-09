"use client";

import { useEffect, useRef, useState } from "react";
import { NOTE_MAX_CHARS } from "@/lib/verses";
import { CloseIcon } from "./icons";
import { useT } from "./LocaleProvider";

export type NoteRequest = { reference: string; verse: string; note: string | null };

/** Écrire, modifier ou supprimer sa note personnelle sur un verset. */
export function NoteSheet({ request, onSave, onClose }: { request: NoteRequest | null; onSave: (note: string | null) => void; onClose: () => void }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");

  useEffect(() => {
    if (!request) return;
    setText(request.note ?? "");
    dialog.current?.showModal();
  }, [request]);

  const close = () => dialog.current?.close();
  const save = (note: string | null) => {
    onSave(note);
    close();
  };

  return (
    <dialog ref={dialog} className="feuille" aria-label={request ? t(`Note sur ${request.reference}`, `Note on ${request.reference}`) : undefined} onClose={onClose}>
      {request && (
        <form
          className="feuille-corps"
          onSubmit={(event) => {
            event.preventDefault();
            save(text.trim() || null);
          }}
        >
          <button type="button" className="feuille-fermer" aria-label={t("Fermer", "Close")} onClick={close}>
            <CloseIcon />
          </button>
          <h2 className="titre-section note-titre">
            {t("Ma note", "My note")} · {request.reference}
          </h2>
          <blockquote className="note-verset">{request.verse}</blockquote>
          <label className="champ">
            <span>{t("Ce que ce verset me dit", "What this verse says to me")}</span>
            <textarea value={text} maxLength={NOTE_MAX_CHARS} rows={5} onChange={(event) => setText(event.target.value)} placeholder={t("Une pensée, une prière, une décision…", "A thought, a prayer, a decision…")} />
            <span className="champ-aide">
              {t("Visible par vous seul", "Only visible to you")} · {text.length}/{NOTE_MAX_CHARS}
            </span>
          </label>
          <button type="submit" className="bouton" disabled={!text.trim() && !request.note}>
            {t("Enregistrer la note", "Save the note")}
          </button>
          {request.note && (
            <button type="button" className="lien-bouton lien-danger" onClick={() => save(null)}>
              {t("Supprimer la note", "Delete the note")}
            </button>
          )}
        </form>
      )}
    </dialog>
  );
}
