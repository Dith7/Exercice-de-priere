"use client";

import { type ChangeEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { BLESSINGS, type FlyerModel } from "@/lib/birthdays";
import type { Locale } from "@/lib/i18n";
import { type Crop, type FlyerData, type FlyerFonts, FLYER_HEIGHT, FLYER_WIDTH, PHOTO_FRAMES, drawFlyer, drawFlyerOn, flyerFontsReady } from "./birthdayFlyer";
import { ShareIcon } from "./icons";
import { type ShareRequest, ShareSheet } from "./ShareSheet";

const MODELS: { id: FlyerModel; label: string }[] = [
  { id: "editorial", label: "Éditorial" },
  { id: "souvenir", label: "Souvenir" },
];

const NO_CROP: Crop = { zoom: 1, x: 0, y: 0 };
const clamp = (value: number) => Math.max(-1, Math.min(1, value));

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image"));
    image.src = src;
  });
}

/** Lit les polices de l'app et celle des flyers, déclarées en variables CSS. */
function readFonts(element: HTMLElement): FlyerFonts {
  const styles = getComputedStyle(element);
  return {
    display: styles.getPropertyValue("--font-display").trim() || "system-ui, sans-serif",
    serif: styles.getPropertyValue("--font-lecture").trim() || "Georgia, serif",
    sans: styles.getPropertyValue("--font-texte").trim() || "system-ui, sans-serif",
  };
}

/** Flyer d'anniversaire : la photo est choisie et recadrée sur le téléphone, puis l'image se partage. Rien n'est envoyé au serveur. */
export function FlyerTool({
  firstName,
  date: initialDate,
  locale: initialLocale,
  model: initialModel,
  blessing: initialBlessing,
}: {
  firstName: string;
  date: string;
  locale: Locale;
  model: FlyerModel;
  blessing: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const [fonts, setFonts] = useState<FlyerFonts | null>(null);
  const [emblem, setEmblem] = useState<HTMLImageElement | null>(null);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState<Crop>(NO_CROP);
  const [model, setModel] = useState(initialModel);
  const [blessing, setBlessing] = useState(initialBlessing);
  const [locale, setLocale] = useState(initialLocale);
  const [name, setName] = useState(firstName);
  const [date, setDate] = useState(initialDate);
  const [request, setRequest] = useState<ShareRequest | null>(null);
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    if (!root.current) return;
    const found = readFonts(root.current);
    flyerFontsReady(found).then(() => setFonts(found));
    loadImage("/images/embleme.webp").then(setEmblem, () => setEmblem(null));
  }, []);

  const verse = BLESSINGS[blessing];
  const data: FlyerData | null = fonts
    ? { model, photo, crop, name: name.trim() || firstName, date, verse: { text: verse.text[locale], ref: verse.ref[locale] }, locale, fonts, emblem }
    : null;

  useEffect(() => {
    if (data && canvas.current) drawFlyerOn(canvas.current, data);
  });

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoError(false);
    try {
      const image = await loadImage(URL.createObjectURL(file));
      setPhoto(image);
      setCrop(NO_CROP);
    } catch {
      setPhotoError(true);
    }
  }

  // Glisser la photo du doigt : le décalage se ramène à la marge que laisse l'agrandissement.
  function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!photo) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, crop };
  }
  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!drag.current || !photo || !canvas.current) return;
    const ratio = FLYER_WIDTH / canvas.current.clientWidth;
    const frame = PHOTO_FRAMES[model];
    const scale = Math.max(frame.width / photo.naturalWidth, frame.height / photo.naturalHeight) * drag.current.crop.zoom;
    const spareX = photo.naturalWidth * scale - frame.width;
    const spareY = photo.naturalHeight * scale - frame.height;
    const dx = (event.clientX - drag.current.x) * ratio;
    const dy = (event.clientY - drag.current.y) * ratio;
    setCrop({
      ...drag.current.crop,
      x: spareX > 0 ? clamp(drag.current.crop.x + (2 * dx) / spareX) : 0,
      y: spareY > 0 ? clamp(drag.current.crop.y + (2 * dy) / spareY) : 0,
    });
  }
  function onPointerUp() {
    drag.current = null;
  }

  function share() {
    if (!data) return;
    const snapshot = data;
    const text = locale === "en" ? `Happy birthday, ${snapshot.name}! — La famille Exercice de Prière` : `Joyeux anniversaire, ${snapshot.name} ! — La famille Exercice de Prière`;
    setRequest({
      label: `Flyer d'anniversaire de ${snapshot.name}`,
      fileName: `anniversaire-${snapshot.name.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}.png`,
      text,
      width: FLYER_WIDTH,
      height: FLYER_HEIGHT,
      draw: () => drawFlyer(snapshot),
    });
  }

  return (
    <div className="flyer-outil" ref={root}>
      <div className="flyer-apercu">
        <canvas
          ref={canvas}
          width={FLYER_WIDTH}
          height={FLYER_HEIGHT}
          aria-label={`Aperçu du flyer de ${name}`}
          data-deplacable={Boolean(photo)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
        {!fonts && (
          <p className="flyer-attente" role="status">
            Préparation de l&apos;aperçu…
          </p>
        )}
      </div>

      <section className="carte pile" aria-labelledby="flyer-photo">
        <h2 id="flyer-photo" className="titre-section">
          La photo
        </h2>
        <label className="bouton">
          <input type="file" name="photo" accept="image/*" className="visuellement-cache" onChange={choosePhoto} />
          {photo ? "Changer la photo" : "Choisir la photo"}
        </label>
        {photoError && (
          <p className="alerte" role="alert">
            Cette image ne s&apos;ouvre pas. Essayez une autre photo (JPEG ou PNG).
          </p>
        )}
        {photo && (
          <>
            <label className="champ">
              Agrandir
              <input type="range" name="zoom" min="1" max="3" step="0.01" value={crop.zoom} onChange={(event) => setCrop({ ...crop, zoom: Number(event.target.value) })} />
            </label>
            <label className="champ">
              Gauche ou droite
              <input type="range" name="decalage-x" min="-1" max="1" step="0.01" value={crop.x} onChange={(event) => setCrop({ ...crop, x: Number(event.target.value) })} />
            </label>
            <label className="champ">
              Haut ou bas
              <input type="range" name="decalage-y" min="-1" max="1" step="0.01" value={crop.y} onChange={(event) => setCrop({ ...crop, y: Number(event.target.value) })} />
            </label>
            <p className="discret">Vous pouvez aussi faire glisser la photo du doigt dans l&apos;aperçu.</p>
            {(crop.zoom !== 1 || crop.x !== 0 || crop.y !== 0) && (
              <button type="button" className="lien-bouton" onClick={() => setCrop(NO_CROP)}>
                Recentrer la photo
              </button>
            )}
          </>
        )}
        <p className="discret">La photo reste sur ce téléphone : elle n&apos;est envoyée nulle part.</p>
      </section>

      <section className="carte pile" aria-labelledby="flyer-texte">
        <h2 id="flyer-texte" className="titre-section">
          Le modèle et le texte
        </h2>
        <div className="segments" role="radiogroup" aria-label="Modèle">
          {MODELS.map((item) => (
            <button key={item.id} type="button" role="radio" aria-checked={model === item.id} onClick={() => setModel(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <label className="champ">
          Prénom sur le flyer
          <input name="prenom" autoComplete="off" value={name} maxLength={30} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="champ">
          Date de l&apos;anniversaire
          <input type="date" name="date" value={date} onChange={(event) => event.target.value && setDate(event.target.value)} />
        </label>
        <label className="champ">
          Verset
          <select name="verset" value={blessing} onChange={(event) => setBlessing(Number(event.target.value))}>
            {BLESSINGS.map((item, index) => (
              <option key={item.ref.fr} value={index}>
                {item.ref[locale]}
              </option>
            ))}
          </select>
        </label>
        <div className="segments" role="radiogroup" aria-label="Langue du flyer">
          {(["fr", "en"] as const).map((value) => (
            <button key={value} type="button" role="radio" aria-checked={locale === value} onClick={() => setLocale(value)}>
              {value === "fr" ? "Français" : "English"}
            </button>
          ))}
        </div>
      </section>

      <button type="button" className="bouton" onClick={share} disabled={!data}>
        <ShareIcon />
        Partager le flyer
      </button>
      <ShareSheet request={request} onClose={() => setRequest(null)} />
    </div>
  );
}
