"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { Scene } from "@/lib/scenes";
import { CloseIcon, PlayIcon } from "./icons";
import { marquerSceneVue } from "./scenesVues";

/** La vidéo s'ouvre dans une fenêtre, et ne se charge qu'à ce moment-là. */
function SceneLecteur({ scene, locale, groupUrl, onClose, toutes = false }: { scene: Scene; locale: Locale; groupUrl?: string; onClose: () => void; toutes?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const en = locale === "en";

  useEffect(() => {
    marquerSceneVue(scene.day);
    dialog.current?.showModal();
    video.current?.play().catch(() => {
      // Lecture automatique refusée : le bouton de lecture de la vidéo reste là.
    });
  }, [scene.day]);

  function close() {
    video.current?.pause();
    dialog.current?.close();
  }

  return (
    <dialog ref={dialog} className="feuille scene-feuille" aria-label={`Parole en Scène : ${scene.titre}`} onClose={onClose} onClick={(event) => event.target === dialog.current && close()}>
      <div className="feuille-corps">
        <button type="button" className="feuille-fermer scene-fermer" aria-label={en ? "Close" : "Fermer"} onClick={close}>
          <CloseIcon />
        </button>
        <video ref={video} className="scene-video" controls playsInline preload="metadata" poster={scene.poster ?? undefined} src={scene.video} />
        <p className="scene-titre-feuille">
          {scene.titre} <span className="discret">· {scene.reference}</span>
        </p>
        {en && <p className="discret">Video in French, with French subtitles.</p>}
        <p className="scene-question">
          <strong>{en ? "And you?" : "Et vous ?"}</strong> {scene.question}
        </p>
        {groupUrl && (
          <a className="bouton bouton-secondaire" href={groupUrl} target="_blank" rel="noopener noreferrer">
            {en ? "Answer in the group" : "Répondre dans le groupe"}
          </a>
        )}
        {toutes && (
          <a className="lien-bouton" href="/scenes">
            {en ? "All the videos" : "Toutes les vidéos"}
          </a>
        )}
      </div>
    </dialog>
  );
}

function Vignette({ scene, onOpen, grande = false }: { scene: Scene; onOpen: () => void; grande?: boolean }) {
  return (
    <button type="button" className={grande ? "scene-vignette scene-vignette-grande" : "scene-vignette"} onClick={onOpen}>
      <span className="scene-image" style={scene.poster ? { backgroundImage: `url("${scene.poster}")` } : undefined}>
        <span className="scene-lecture" aria-hidden="true">
          <PlayIcon size={26} />
        </span>
        <span className="scene-duree">{scene.duree}</span>
      </span>
    </button>
  );
}

/** Dans la carte du jour : une seule ligne ; la vidéo s'ouvre en grand quand on la touche. */
export function SceneLigne({ scene, locale, groupUrl }: { scene: Scene; locale: Locale; groupUrl?: string }) {
  const [ouverte, setOuverte] = useState(false);
  return (
    <>
      <button type="button" className="scene-ligne" onClick={() => setOuverte(true)}>
        <span className="scene-ligne-icone" aria-hidden="true">
          <PlayIcon size={18} />
        </span>
        <span className="scene-ligne-texte">
          <span className="scene-serie">Parole en Scène</span>
          <span className="scene-ligne-titre">{scene.titre}</span>
        </span>
        <span className="scene-ligne-duree">{scene.duree}</span>
      </button>
      {ouverte && <SceneLecteur scene={scene} locale={locale} groupUrl={groupUrl} onClose={() => setOuverte(false)} toutes />}
    </>
  );
}

/** Une carte compacte avec vignette (gardée pour d'autres pages). */
export function SceneCard({ scene, locale, groupUrl, showAll = true }: { scene: Scene; locale: Locale; groupUrl?: string; showAll?: boolean }) {
  const [ouverte, setOuverte] = useState(false);
  const en = locale === "en";
  return (
    <section className="carte scene-carte" aria-label="Parole en Scène">
      <Vignette scene={scene} onOpen={() => setOuverte(true)} />
      <div className="scene-texte">
        <span className="scene-serie">Parole en Scène</span>
        <h2 className="titre-section">{scene.titre}</h2>
        <p className="discret">
          {scene.reference} · {scene.duree}
        </p>
        <button type="button" className="bouton scene-regarder" onClick={() => setOuverte(true)}>
          <PlayIcon size={20} />
          {en ? "Watch" : "Regarder"}
        </button>
        {showAll && (
          <a className="lien-bouton scene-toutes" href="/scenes">
            {en ? "All the videos" : "Toutes les vidéos"}
          </a>
        )}
      </div>
      {ouverte && <SceneLecteur scene={scene} locale={locale} groupUrl={groupUrl} onClose={() => setOuverte(false)} />}
    </section>
  );
}

/** Onglet « Vidéos » : la vidéo du jour en tête, puis une grille des précédentes, deux par ligne au moins. */
export function ScenesGrille({ scenes, locale, groupUrl, aujourdhui = null }: { scenes: Scene[]; locale: Locale; groupUrl?: string; aujourdhui?: number | null }) {
  const [ouverte, setOuverte] = useState<Scene | null>(null);
  const en = locale === "en";
  const duJour = scenes[0]?.day === aujourdhui ? scenes[0] : null;
  const precedentes = duJour ? scenes.slice(1) : scenes;
  return (
    <>
      {duJour && (
        <section className="scene-du-jour" aria-label={en ? "Today's video" : "La vidéo du jour"}>
          <h2 className="titre-section">{en ? "Today's video" : "La vidéo du jour"}</h2>
          <div className="carte scene-carte">
            <Vignette scene={duJour} onOpen={() => setOuverte(duJour)} />
            <div className="scene-texte">
              <p className="scene-nom">{duJour.titre}</p>
              <p className="discret">{duJour.reference}</p>
              <p className="discret">{duJour.duree}</p>
              <button type="button" className="bouton scene-regarder" onClick={() => setOuverte(duJour)}>
                <PlayIcon size={20} />
                {en ? "Watch" : "Regarder"}
              </button>
            </div>
          </div>
        </section>
      )}
      {duJour && precedentes.length > 0 && <h2 className="titre-section">{en ? "Previous videos" : "Les vidéos précédentes"}</h2>}
      <ul className="scenes-grille">
        {precedentes.map((scene) => (
          <li key={scene.day}>
            <Vignette scene={scene} onOpen={() => setOuverte(scene)} grande />
            <p className="scene-jour">{en ? `Day ${scene.day}` : `Jour ${scene.day}`}</p>
            <p className="scene-nom">{scene.titre}</p>
            <p className="discret scene-ref">{scene.reference}</p>
          </li>
        ))}
      </ul>
      {ouverte && <SceneLecteur scene={ouverte} locale={locale} groupUrl={groupUrl} onClose={() => setOuverte(null)} />}
    </>
  );
}
