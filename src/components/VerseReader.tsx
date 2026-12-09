"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { markVerses } from "@/app/(app)/actions";
import {
  HIGHLIGHT_COLORS,
  HIGHLIGHT_LABELS,
  HIGHLIGHT_LABELS_EN,
  type HighlightColor,
  SHARE_MAX_CHARS,
  type VerseMark,
  type VerseRef,
  compareVerses,
  formatReference,
  verseKey,
  verseShareText,
} from "@/lib/verses";
import { reloadIfAppUpdated } from "./appUpdate";
import { AudioBar, useChapterPlayer } from "./AudioPlayer";
import { CloseIcon, CopyIcon, ExternalIcon, HeadphonesIcon, NoColorIcon, NoteIcon, PauseIcon, ShareIcon, StarIcon } from "./icons";
import { useLocale } from "./LocaleProvider";
import { localizeMessage } from "@/lib/messages";
import { audioUrl } from "@/lib/i18n";
import { type NoteRequest, NoteSheet } from "./NoteSheet";
import { refreshPages } from "./OfflinePages";
import { type ShareRequest, ShareSheet } from "./ShareSheet";
import { drawVerseCard } from "./verseCard";

/** audio : l'adresse du chapitre lu dans l'app, ou null s'il n'est pas encore produit (lien YouVersion à la place). */
export type ReaderChapter = { label: string; anchor: string; book: string; chapter: number; verses: string[]; audio: string | null };
type Mark = { color: HighlightColor | null; favorite: boolean; note: string | null };
type Change = { color?: HighlightColor | null; favorite?: boolean; note?: string | null };

const TIP_KEY = "ep-astuce-versets";

/** Le texte du jour, où chaque verset se touche pour être surligné, mis en favori, annoté, copié ou partagé en image. */
export function VerseReader({ chapters, marks: initialMarks, pagePath }: { chapters: ReaderChapter[]; marks: VerseMark[]; pagePath: string }) {
  const locale = useLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  const [marks, setMarks] = useState(() => new Map<string, Mark>(initialMarks.map((mark) => [verseKey(mark), { color: mark.color, favorite: mark.favorite, note: mark.note }])));
  const [selected, setSelected] = useState<VerseRef[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; id: number } | null>(null);
  const [tip, setTip] = useState(false);
  const [share, setShare] = useState<ShareRequest | null>(null);
  const [noteRequest, setNoteRequest] = useState<(NoteRequest & { ref: VerseRef }) | null>(null);
  const [pending, startTransition] = useTransition();
  const player = useChapterPlayer(chapters);

  const texts = useMemo(() => {
    const map = new Map<string, string>();
    for (const chapter of chapters) chapter.verses.forEach((text, index) => map.set(verseKey({ book: chapter.book, chapter: chapter.chapter, verse: index + 1 }), text));
    return map;
  }, [chapters]);

  useEffect(() => {
    try {
      setTip(!localStorage.getItem(TIP_KEY));
    } catch {
      setTip(false);
    }
  }, []);

  const selectedKeys = new Set(selected.map(verseKey));
  const ordered = [...selected].sort(compareVerses);
  const reference = ordered.length > 0 ? formatReference(ordered, locale) : "";
  const selectedText = ordered.map((ref) => texts.get(verseKey(ref)) ?? "");
  const allFavorite = ordered.length > 0 && ordered.every((ref) => marks.get(verseKey(ref))?.favorite);
  const anyColor = ordered.some((ref) => marks.get(verseKey(ref))?.color);
  const tooLong = selectedText.join(" ").length > SHARE_MAX_CHARS;
  const single = ordered.length === 1 ? ordered[0] : null;
  const singleNote = single ? (marks.get(verseKey(single))?.note ?? null) : null;

  function toggle(ref: VerseRef) {
    setError(null);
    setNotice(null);
    setSelected((current) => (current.some((item) => verseKey(item) === verseKey(ref)) ? current.filter((item) => verseKey(item) !== verseKey(ref)) : [...current, ref]));
    if (tip) {
      setTip(false);
      try {
        localStorage.setItem(TIP_KEY, "1");
      } catch {}
    }
  }

  function apply(change: Change, message: string, refs: VerseRef[] = ordered) {
    const before = marks;
    const next = new Map(marks);
    for (const ref of refs) {
      const current = next.get(verseKey(ref)) ?? { color: null, favorite: false, note: null };
      next.set(verseKey(ref), {
        color: change.color !== undefined ? change.color : current.color,
        favorite: change.favorite ?? current.favorite,
        note: change.note !== undefined ? change.note : current.note,
      });
    }
    setMarks(next);
    setSelected([]);
    setError(null);
    startTransition(async () => {
      try {
        const result = await markVerses({ verses: refs, ...change });
        if (!result.ok) {
          setMarks(before);
          setError(localizeMessage(result.error, locale));
          return;
        }
        setNotice({ text: message, id: Date.now() });
        refreshPages([pagePath, "/versets"]);
      } catch (caught) {
        setMarks(before);
        if (!reloadIfAppUpdated(caught)) setError(t("Pas de connexion : rien n'a été enregistré, réessayez.", "No connection: nothing was saved, please try again."));
      }
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(verseShareText(selectedText, reference, locale));
      setNotice({ text: t("Copié.", "Copied."), id: Date.now() });
      setSelected([]);
    } catch {
      setError(t("La copie n'a pas fonctionné sur ce téléphone.", "Copying did not work on this phone."));
    }
  }

  function openNote() {
    if (!single) return;
    setNoteRequest({ ref: single, reference, verse: selectedText[0], note: singleNote });
  }

  function openShare() {
    const text = selectedText.join(" ");
    const ref = reference;
    setShare({
      label: t(`Partager ${ref}`, `Share ${ref}`),
      fileName: "exercice-de-priere-verset.png",
      text: verseShareText(selectedText, ref, locale),
      width: 1080,
      height: 1350,
      draw: () => drawVerseCard({ text, reference: ref, locale }),
    });
  }

  return (
    <>
      {tip && (
        <p className="astuce-versets">
          {t(
            "Touchez un verset pour le surligner, l'ajouter à vos favoris, y écrire une note ou le partager en image.",
            "Tap a verse to highlight it, add it to your favourites, write a note or share it as an image.",
          )}
        </p>
      )}

      {chapters.map((chapter, index) => (
        <article key={chapter.anchor} id={chapter.anchor} className="carte lecture-chapitre">
          <div className="chapitre-tete">
            <h2>{chapter.label}</h2>
            {chapter.audio ? (
              <button
                type="button"
                className="bouton-ecouter"
                aria-pressed={player.current === index && player.playing}
                aria-label={player.current === index && player.playing ? t(`Mettre en pause ${chapter.label}`, `Pause ${chapter.label}`) : t(`Écouter ${chapter.label}`, `Listen to ${chapter.label}`)}
                onClick={() => player.toggle(index)}
              >
                {player.current === index && player.playing ? <PauseIcon size={18} /> : <HeadphonesIcon />}
                {player.current === index && player.playing ? t("Pause", "Pause") : t("Écouter", "Listen")}
              </button>
            ) : (
              audioUrl(chapter.book, chapter.chapter, locale) && (
                <a
                  className="bouton-ecouter bouton-youversion"
                  href={audioUrl(chapter.book, chapter.chapter, locale) as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(`${chapter.label} pas encore lu dans l'app : l'écouter sur YouVersion (nouvel onglet)`, `${chapter.label} not yet read in the app: listen on YouVersion (new tab)`)}
                >
                  YouVersion
                  <ExternalIcon />
                </a>
              )
            )}
          </div>
          <p>
            {chapter.verses.map((text, index) => {
              const ref = { book: chapter.book, chapter: chapter.chapter, verse: index + 1 };
              const key = verseKey(ref);
              const mark = marks.get(key);
              return (
                <span key={index}>
                  <span
                    id={`${chapter.anchor}-${index + 1}`}
                    className="verset-lecture"
                    role="button"
                    tabIndex={0}
                    aria-pressed={selectedKeys.has(key)}
                    data-couleur={mark?.color ?? undefined}
                    data-favori={mark?.favorite || undefined}
                    data-note={mark?.note ? true : undefined}
                    onClick={() => toggle(ref)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggle(ref);
                      }
                    }}
                  >
                    {index === 0 && /^\p{L}/u.test(text) ? (
                      <>
                        <span className="lettrine">{text[0]}</span>
                        {text.slice(1)}
                      </>
                    ) : (
                      <>
                        <sup>{index + 1}</sup>
                        {text}
                      </>
                    )}
                  </span>{" "}
                </span>
              );
            })}
          </p>
        </article>
      ))}

      {(error || notice) && selected.length === 0 && (
        <p key={error ? "erreur" : notice?.id} className={error ? "alerte alerte-versets" : "info-versets"} role={error ? "alert" : "status"}>
          {error ?? notice?.text}
        </p>
      )}

      {selected.length > 0 && (
        <div className="barre-versets" role="toolbar" aria-label={t(`Actions pour ${reference}`, `Actions for ${reference}`)}>
          <div className="barre-versets-tete">
            <strong>{reference}</strong>
            <button type="button" className="barre-versets-fermer" aria-label={t("Annuler la sélection", "Cancel the selection")} onClick={() => setSelected([])}>
              <CloseIcon />
            </button>
          </div>
          {singleNote && <p className="barre-versets-note">{singleNote}</p>}
          <div className="barre-versets-couleurs">
            {HIGHLIGHT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className="pastille-couleur"
                data-couleur={color}
                aria-label={t(`Surligner en ${HIGHLIGHT_LABELS[color].toLowerCase()}`, `Highlight in ${HIGHLIGHT_LABELS_EN[color].toLowerCase()}`)}
                disabled={pending}
                onClick={() => apply({ color }, t("Surligné.", "Highlighted."))}
              />
            ))}
            {anyColor && (
              <button type="button" className="pastille-couleur pastille-aucune" aria-label={t("Retirer la couleur", "Remove the colour")} disabled={pending} onClick={() => apply({ color: null }, t("Couleur retirée.", "Colour removed."))}>
                <NoColorIcon />
              </button>
            )}
          </div>
          <div className="barre-versets-actions">
            <button
              type="button"
              aria-pressed={allFavorite}
              disabled={pending}
              onClick={() => apply({ favorite: !allFavorite }, allFavorite ? t("Retiré des favoris.", "Removed from favourites.") : t("Ajouté à vos favoris.", "Added to your favourites."))}
            >
              <StarIcon filled={allFavorite} />
              {t("Favori", "Favourite")}
            </button>
            <button type="button" aria-pressed={Boolean(singleNote)} disabled={!single || pending} onClick={openNote}>
              <NoteIcon />
              Note
            </button>
            <button type="button" onClick={copy}>
              <CopyIcon />
              {t("Copier", "Copy")}
            </button>
            <button type="button" disabled={tooLong} onClick={openShare}>
              <ShareIcon />
              Image
            </button>
          </div>
          {!single && <p className="barre-versets-aide">{t("La note se met sur un seul verset.", "A note goes on a single verse.")}</p>}
          {tooLong && <p className="barre-versets-aide">{t("Pour l'image, choisissez quelques versets seulement.", "For the image, choose just a few verses.")}</p>}
        </div>
      )}

      <AudioBar player={player} chapters={chapters} hidden={selected.length > 0} />
      <ShareSheet request={share} onClose={() => setShare(null)} />
      <NoteSheet
        request={noteRequest}
        onClose={() => setNoteRequest(null)}
        onSave={(note) => noteRequest && apply({ note }, note ? t("Note enregistrée.", "Note saved.") : t("Note supprimée.", "Note deleted."), [noteRequest.ref])}
      />
    </>
  );
}
