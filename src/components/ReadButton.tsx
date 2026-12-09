"use client";

import type { CSSProperties } from "react";
import { CheckIcon } from "./icons";
import { useT } from "./LocaleProvider";
import { useDayToggle } from "./useDayToggle";

const SPARK_COUNT = 18;

/** Une petite gerbe d'éclats, relancée à chaque fois que le jour est marqué comme lu. */
export function Sparks() {
  return (
    <span className="eclats" aria-hidden="true">
      {Array.from({ length: SPARK_COUNT }, (_, index) => {
        const angle = (360 / SPARK_COUNT) * index;
        const distance = 70 + ((index * 37) % 90);
        return <i key={index} style={{ "--i": index, "--angle": `${angle}deg`, "--distance": `-${distance}px` } as CSSProperties} />;
      })}
    </span>
  );
}

export function ReadButton({ day, checked, short = false }: { day: number; checked: boolean; short?: boolean }) {
  const t = useT();
  const toggle = useDayToggle(day, checked);
  const doneLabel = short ? t("Lu", "Read") : t("Lu aujourd'hui", "Read today");
  return (
    <>
      {toggle.celebrations > 0 && toggle.checked && <Sparks key={toggle.celebrations} />}
      <button
        type="button"
        className="bouton-lu"
        aria-pressed={toggle.checked}
        aria-busy={toggle.pending}
        onClick={toggle.toggle}
      >
        {toggle.checked && <CheckIcon size={24} />}
        {toggle.checked ? doneLabel : t("J'ai lu", "I've read it")}
      </button>
      {toggle.checked && <p className="jour-aide">{t("Touchez à nouveau pour annuler.", "Tap again to undo.")}</p>}
      {toggle.error && (
        <p className="alerte" role="alert">
          {toggle.error}
        </p>
      )}
    </>
  );
}
