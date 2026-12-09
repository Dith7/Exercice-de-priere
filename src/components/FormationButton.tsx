"use client";

import { CheckIcon } from "./icons";
import { useLocalizeError, useT } from "./LocaleProvider";
import { Sparks } from "./ReadButton";
import { useFormationToggle } from "./useDayToggle";

export function FormationButton({ formation, done }: { formation: number; done: boolean }) {
  const t = useT();
  const localizeError = useLocalizeError();
  const toggle = useFormationToggle(formation, done);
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
        {toggle.checked
          ? t(`Formation ${formation} terminée`, `Training ${formation} done`)
          : t(`J'ai lu la formation ${formation} et répondu aux questions`, `I've read training ${formation} and answered the questions`)}
      </button>
      {toggle.checked && <p className="jour-aide">{t("Touchez à nouveau pour annuler.", "Tap again to undo.")}</p>}
      {toggle.error && (
        <p className="alerte" role="alert">
          {localizeError(toggle.error)}
        </p>
      )}
    </>
  );
}
