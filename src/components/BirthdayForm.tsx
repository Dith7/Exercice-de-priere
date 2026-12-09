"use client";

import { type FormEvent, useState, useTransition } from "react";
import { saveBirthday } from "@/app/(app)/actions";
import { parseBirthday } from "@/lib/birthdays";
import { intlLocale } from "@/lib/i18n";
import { reloadIfAppUpdated } from "./appUpdate";
import { useLocale, useT } from "./LocaleProvider";

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);

/** Date de naissance facultative : jour et mois seulement. */
export function BirthdayForm({ birthday }: { birthday: string | null }) {
  const t = useT();
  const locale = useLocale();
  const saved = parseBirthday(birthday);
  const [day, setDay] = useState(saved ? String(saved.day) : "");
  const [month, setMonth] = useState(saved ? String(saved.month) : "");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const months = Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat(intlLocale(locale), { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, index, 15))));

  function send(value: { month: number; day: number } | null) {
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await saveBirthday(value);
        if (!result.ok) {
          setMessage({ ok: false, text: t(result.error, "This date does not exist.") });
          return;
        }
        if (!value) {
          setDay("");
          setMonth("");
        }
        setMessage({ ok: true, text: value ? t("Date enregistrée.", "Date saved.") : t("Date effacée.", "Date removed.") });
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setMessage({ ok: false, text: t("Pas de connexion. Réessayez.", "No connection. Try again.") });
      }
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (day && month) send({ month: Number(month), day: Number(day) });
  }

  return (
    <form className="carte pile" onSubmit={submit} aria-label={t("Date de naissance", "Date of birth")}>
      <h2 className="titre-section">
        {t("Date de naissance", "Date of birth")} <span className="facultatif">{t("facultatif", "optional")}</span>
      </h2>
      <p className="discret">{t("Le jour et le mois seulement.", "Day and month only.")}</p>
      <div className="champs-ligne">
        <label className="champ">
          {t("Jour", "Day")}
          <select value={day} onChange={(event) => setDay(event.target.value)} required>
            <option value="">–</option>
            {DAYS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="champ">
          {t("Mois", "Month")}
          <select value={month} onChange={(event) => setMonth(event.target.value)} required>
            <option value="">–</option>
            {months.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {message && (
        <p className={message.ok ? "avis" : "alerte"} role={message.ok ? "status" : "alert"}>
          {message.text}
        </p>
      )}
      <button type="submit" className="bouton bouton-secondaire" disabled={pending || !day || !month}>
        {t("Enregistrer", "Save")}
      </button>
      {saved && (
        <button type="button" className="lien-bouton" disabled={pending} onClick={() => send(null)}>
          {t("Effacer la date", "Remove the date")}
        </button>
      )}
    </form>
  );
}
