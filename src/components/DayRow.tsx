"use client";

import { CheckIcon, LockIcon } from "./icons";
import { useT } from "./LocaleProvider";
import { useDayToggle } from "./useDayToggle";

type Props = {
  day: number;
  passage: string;
  dateLabel: string;
  checked: boolean;
  locked: boolean;
  future: boolean;
  today: boolean;
  sunday: boolean;
};

export function DayRow({ day, passage, dateLabel, checked, locked, future, today, sunday }: Props) {
  const t = useT();
  const toggle = useDayToggle(day, checked);
  return (
    <li id={today ? "aujourdhui" : undefined}>
      <div className="ligne-jour" data-aujourdhui={today} data-dimanche={sunday} data-futur={future && !toggle.checked} data-lu={!locked && toggle.checked}>
        <span className="ligne-jour-numero">
          {t("J", "D")}
          {day}
        </span>
        <div>
          <div className="ligne-jour-date">
            {dateLabel} {today && <span className="etiquette">{t("Aujourd'hui", "Today")}</span>}
          </div>
          <a className="ligne-jour-passage" href={`/lire/${day}`}>
            {passage}
          </a>
          {toggle.error && (
            <p className="alerte" role="alert">
              {toggle.error}
            </p>
          )}
        </div>
        {locked ? (
          <span className="case-jour" aria-disabled="true" title={t("Pas encore ouvert", "Not open yet")}>
            <LockIcon />
            <span className="visuellement-masque">{t(`Jour ${day} verrouillé`, `Day ${day} locked`)}</span>
          </span>
        ) : (
          <button
            type="button"
            className="case-jour"
            role="checkbox"
            aria-checked={toggle.checked}
            aria-busy={toggle.pending}
            aria-label={t(`Jour ${day}, ${passage}`, `Day ${day}, ${passage}`)}
            onClick={toggle.toggle}
          >
            <span className="case-jour-carre">{toggle.checked && <CheckIcon size={18} />}</span>
          </button>
        )}
      </div>
    </li>
  );
}
