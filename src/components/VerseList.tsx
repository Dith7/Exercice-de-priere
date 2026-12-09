"use client";

import { EmptyState } from "./EmptyState";
import { useState, useTransition } from "react";
import { markVerses } from "@/app/(app)/actions";
import { SHARE_MAX_CHARS, type VerseMark, verseKey, verseShareText } from "@/lib/verses";
import { reloadIfAppUpdated } from "./appUpdate";
import { ShareIcon, StarIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { localizeMessage } from "@/lib/messages";
import { refreshPages } from "./OfflinePages";
import { type ShareRequest, ShareSheet } from "./ShareSheet";
import { drawVerseCard } from "./verseCard";

export type SavedVerse = VerseMark & { reference: string; text: string; href: string | null };

type Filter = "favoris" | "surlignes" | "notes";

export function VerseList({ verses: initial }: { verses: SavedVerse[] }) {
  const locale = useLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const [verses, setVerses] = useState(initial);
  const [filter, setFilter] = useState<Filter>(() => {
    if (initial.some((verse) => verse.favorite)) return "favoris";
    if (initial.some((verse) => verse.color)) return "surlignes";
    return initial.some((verse) => verse.note) ? "notes" : "favoris";
  });
  const [share, setShare] = useState<ShareRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const favorites = verses.filter((verse) => verse.favorite);
  const highlighted = verses.filter((verse) => verse.color);
  const notes = verses.filter((verse) => verse.note);
  const shown = filter === "favoris" ? favorites : filter === "surlignes" ? highlighted : notes;

  function remove(verse: SavedVerse) {
    const before = verses;
    const change = filter === "favoris" ? { favorite: false } : filter === "surlignes" ? { color: null } : { note: null };
    setVerses((current) =>
      current.map((item) => (verseKey(item) === verseKey(verse) ? { ...item, ...change } : item)).filter((item) => item.favorite || item.color || item.note),
    );
    setError(null);
    startTransition(async () => {
      try {
        const result = await markVerses({ verses: [{ book: verse.book, chapter: verse.chapter, verse: verse.verse }], ...change });
        if (!result.ok) {
          setVerses(before);
          setError(localizeMessage(result.error, locale));
        } else refreshPages(["/versets"]);
      } catch (caught) {
        setVerses(before);
        if (!reloadIfAppUpdated(caught)) setError(t("Pas de connexion : rien n'a été retiré, réessayez.", "No connection: nothing was removed, please try again."));
      }
    });
  }

  function openShare(verse: SavedVerse) {
    setShare({
      label: t(`Partager ${verse.reference}`, `Share ${verse.reference}`),
      fileName: "exercice-de-priere-verset.png",
      text: verseShareText([verse.text], verse.reference, locale),
      width: 1080,
      height: 1350,
      draw: () => drawVerseCard({ text: verse.text, reference: verse.reference, locale }),
    });
  }

  return (
    <>
      <div className="segments" role="tablist" aria-label={t("Mes versets", "My verses")}>
        <button type="button" role="tab" aria-selected={filter === "favoris"} onClick={() => setFilter("favoris")}>
          {t("Favoris", "Favourites")} ({favorites.length})
        </button>
        <button type="button" role="tab" aria-selected={filter === "surlignes"} onClick={() => setFilter("surlignes")}>
          {t("Surlignés", "Highlighted")} ({highlighted.length})
        </button>
        <button type="button" role="tab" aria-selected={filter === "notes"} onClick={() => setFilter("notes")}>
          Notes ({notes.length})
        </button>
      </div>

      {error && (
        <p className="alerte" role="alert">
          {error}
        </p>
      )}

      {shown.length === 0 ? (
        <EmptyState
          title={filter === "favoris" ? t("Aucun favori pour l'instant", "No favourites yet") : filter === "surlignes" ? t("Aucun verset surligné", "No highlighted verses yet") : t("Aucune note pour l'instant", "No notes yet")}
          text={
            filter === "favoris"
              ? t("Pendant la lecture, touchez un verset qui vous parle, puis l'étoile : il vous attendra ici.", "While reading, tap a verse that speaks to you, then the star: it will wait for you here.")
              : filter === "surlignes"
                ? t("Pendant la lecture, touchez un verset, puis une couleur : vos versets surlignés se rangent ici.", "While reading, tap a verse, then a colour: your highlighted verses are gathered here.")
                : t("Pendant la lecture, touchez un verset, puis « Note » pour écrire ce qu'il vous inspire.", "While reading, tap a verse, then “Note” to write what it inspires in you.")
          }
          action={{ label: t("Ouvrir la lecture du jour", "Open today's reading"), href: "/" }}
        />
      ) : (
        <ul className="liste-versets">
          {shown.map((verse) => (
            <li key={verseKey(verse)} className="carte verset-enregistre" data-couleur={verse.color ?? undefined}>
              <div className="verset-enregistre-tete">
                {verse.href ? <a href={verse.href}>{verse.reference}</a> : <strong>{verse.reference}</strong>}
                {verse.favorite && (
                  <span className="verset-etoile" aria-label={t("Favori", "Favourite")}>
                    <StarIcon filled />
                  </span>
                )}
              </div>
              <p>{verse.text}</p>
              {verse.note && <p className="verset-note">{verse.note}</p>}
              <div className="verset-enregistre-actions">
                {verse.text.length <= SHARE_MAX_CHARS && (
                  <button type="button" className="bouton-texte" onClick={() => openShare(verse)}>
                    <ShareIcon />
                    {t("Image", "Image")}
                  </button>
                )}
                <button type="button" className="bouton-texte" onClick={() => remove(verse)}>
                  {filter === "favoris"
                    ? t("Retirer des favoris", "Remove from favourites")
                    : filter === "surlignes"
                      ? t("Retirer la couleur", "Remove the colour")
                      : t("Supprimer la note", "Delete the note")}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ShareSheet request={share} onClose={() => setShare(null)} />
    </>
  );
}
