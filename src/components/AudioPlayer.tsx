"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { formatClock } from "@/lib/audio";
import { CloseIcon, PauseIcon, PlayIcon, SkipIcon } from "./icons";
import { useLocale } from "./LocaleProvider";

export type AudioChapter = { label: string; audio: string | null };

/** Vitesses proposées, dans l'ordre où le bouton les fait défiler. */
export const PLAYBACK_RATES = [1, 1.25, 1.5, 2, 0.75] as const;
const RATE_KEY = "ep-vitesse-lecture";

/** « 1,25× » en français, « 1.25× » en anglais. */
export function rateLabel(rate: number, locale: string): string {
  return `${locale === "en" ? String(rate) : String(rate).replace(".", ",")}×`;
}

export type ChapterPlayer = {
  current: number | null;
  playing: boolean;
  loading: boolean;
  failed: boolean;
  time: number;
  duration: number;
  toggle: (index: number) => void;
  seek: (seconds: number) => void;
  skip: (delta: number) => void;
  close: () => void;
  rate: number;
  nextRate: () => void;
};

/**
 * Un seul lecteur pour les chapitres du jour : un chapitre fini, le suivant enchaîne.
 * Le son ne se charge qu'au premier appui (rien n'est téléchargé tant qu'on n'écoute pas).
 */
export function useChapterPlayer(chapters: AudioChapter[]): ChapterPlayer {
  const locale = useLocale();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chaptersRef = useRef(chapters);
  const currentRef = useRef<number | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const rateRef = useRef(1);
  chaptersRef.current = chapters;

  // La vitesse choisie reste sur le téléphone pour les chapitres et les jours suivants.
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(RATE_KEY));
      if ((PLAYBACK_RATES as readonly number[]).includes(saved)) {
        rateRef.current = saved;
        setRate(saved);
      }
    } catch {}
  }, []);

  const applyRate = useCallback((audio: HTMLAudioElement) => {
    audio.defaultPlaybackRate = rateRef.current;
    audio.playbackRate = rateRef.current;
    // La voix garde sa hauteur : plus rapide, pas plus aiguë.
    audio.preservesPitch = true;
  }, []);

  const nextRate = useCallback(() => {
    const list = PLAYBACK_RATES as readonly number[];
    const next = list[(list.indexOf(rateRef.current) + 1) % list.length];
    rateRef.current = next;
    setRate(next);
    if (audioRef.current) applyRate(audioRef.current);
    try {
      localStorage.setItem(RATE_KEY, String(next));
    } catch {}
  }, [applyRate]);

  const start = useCallback((index: number) => {
    const audio = audioRef.current;
    const src = chaptersRef.current[index]?.audio;
    if (!audio || !src) return;
    currentRef.current = index;
    setCurrent(index);
    setTime(0);
    setDuration(0);
    setFailed(false);
    setLoading(true);
    audio.src = src;
    applyRate(audio);
    audio.play().catch(() => setLoading(false));
  }, [applyRate]);

  const neighbour = useCallback((step: 1 | -1) => {
    const list = chaptersRef.current;
    for (let index = (currentRef.current ?? -1) + step; index >= 0 && index < list.length; index += step) {
      if (list[index].audio) return index;
    }
    return null;
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;
    const on = (name: string, handler: () => void) => audio.addEventListener(name, handler);
    on("play", () => setPlaying(true));
    on("pause", () => setPlaying(false));
    on("playing", () => setLoading(false));
    on("waiting", () => setLoading(true));
    on("canplay", () => setLoading(false));
    on("timeupdate", () => setTime(audio.currentTime));
    on("durationchange", () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0));
    on("error", () => {
      if (!audio.getAttribute("src")) return;
      setFailed(true);
      setLoading(false);
      setPlaying(false);
    });
    on("ended", () => {
      const next = neighbour(1);
      if (next !== null) start(next);
    });
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, [neighbour, start]);

  const toggle = useCallback(
    (index: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (index !== currentRef.current || failed) return start(index);
      if (audio.paused) {
        setLoading(true);
        audio.play().catch(() => setLoading(false));
      } else audio.pause();
    },
    [failed, start],
  );

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.min(Math.max(0, seconds), audio.duration);
    setTime(audio.currentTime);
  }, []);

  const skip = useCallback((delta: number) => seek((audioRef.current?.currentTime ?? 0) + delta), [seek]);

  const close = useCallback(() => {
    audioRef.current?.pause();
    currentRef.current = null;
    setCurrent(null);
  }, []);

  // Commandes de l'écran verrouillé et des écouteurs.
  useEffect(() => {
    if (!("mediaSession" in navigator) || current === null) return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({
      title: chapters[current]?.label ?? "",
      artist: "Exercice de Prière",
      album: locale === "en" ? "World English Bible" : "Bible Louis Segond 1910",
      artwork: [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    });
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => audioRef.current?.play().catch(() => undefined)],
      ["pause", () => audioRef.current?.pause()],
      ["seekbackward", () => skip(-15)],
      ["seekforward", () => skip(15)],
      ["previoustrack", () => {
        const previous = neighbour(-1);
        if (previous !== null) start(previous);
      }],
      ["nexttrack", () => {
        const next = neighbour(1);
        if (next !== null) start(next);
      }],
    ];
    for (const [action, handler] of handlers) {
      try {
        session.setActionHandler(action, handler);
      } catch {}
    }
  }, [chapters, current, locale, neighbour, skip, start]);

  return { current, playing, loading, failed, time, duration, toggle, seek, skip, close, rate, nextRate };
}

/** La barre du lecteur, en bas de l'écran, tant qu'un chapitre est en cours. */
export function AudioBar({ player, chapters, hidden }: { player: ChapterPlayer; chapters: AudioChapter[]; hidden: boolean }) {
  const locale = useLocale();
  const t = (fr: string, en: string) => (locale === "en" ? en : fr);
  if (player.current === null) return null;
  const chapter = chapters[player.current];
  const progress = player.duration > 0 ? (player.time / player.duration) * 100 : 0;
  const status = player.failed
    ? t("Le son n'a pas pu se charger. Vérifiez la connexion.", "The audio could not load. Check your connection.")
    : player.loading
      ? t("Chargement…", "Loading…")
      : `${formatClock(player.time)} / ${player.duration ? formatClock(player.duration) : "–:––"}`;

  return (
    <>
      <div className="lecteur-espace" aria-hidden="true" />
      <div className="lecteur-audio" hidden={hidden} role="region" aria-label={t(`Lecteur audio : ${chapter.label}`, `Audio player: ${chapter.label}`)}>
        <div className="lecteur-tete">
          <div>
            <strong>{chapter.label}</strong>
            <span className="lecteur-etat" role={player.failed ? "alert" : undefined}>
              {status}
            </span>
          </div>
          <button
            type="button"
            className="lecteur-vitesse"
            aria-label={t(`Vitesse de lecture : ${rateLabel(player.rate, locale)}. Changer`, `Playback speed: ${rateLabel(player.rate, locale)}. Change`)}
            onClick={player.nextRate}
          >
            {rateLabel(player.rate, locale)}
          </button>
          <button type="button" className="lecteur-fermer" aria-label={t("Arrêter et fermer le lecteur", "Stop and close the player")} onClick={player.close}>
            <CloseIcon />
          </button>
        </div>
        <input
          type="range"
          className="lecteur-barre"
          min={0}
          max={player.duration || 1}
          step={1}
          value={Math.min(player.time, player.duration || 1)}
          disabled={!player.duration}
          style={{ "--progression": `${progress}%` } as CSSProperties}
          aria-label={t("Position dans le chapitre", "Position in the chapter")}
          aria-valuetext={`${formatClock(player.time)} / ${formatClock(player.duration)}`}
          onChange={(event) => player.seek(Number(event.target.value))}
        />
        <div className="lecteur-commandes">
          <button type="button" aria-label={t("Reculer de 15 secondes", "Back 15 seconds")} disabled={!player.duration} onClick={() => player.skip(-15)}>
            <SkipIcon />
          </button>
          <button
            type="button"
            className="lecteur-principal"
            aria-label={player.playing ? t("Pause", "Pause") : t("Lecture", "Play")}
            onClick={() => player.toggle(player.current as number)}
          >
            {player.playing ? <PauseIcon size={26} /> : <PlayIcon size={26} />}
          </button>
          <button type="button" aria-label={t("Avancer de 15 secondes", "Forward 15 seconds")} disabled={!player.duration} onClick={() => player.skip(15)}>
            <SkipIcon forward />
          </button>
        </div>
      </div>
    </>
  );
}
