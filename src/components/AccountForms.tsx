"use client";

import { type FormEvent, useState, useTransition } from "react";
import { changePin, logout } from "@/app/(app)/actions";
import { reloadIfAppUpdated } from "./appUpdate";
import { clearPageCache } from "./clearPageCache";
import { ChevronIcon } from "./icons";
import { useLocalizeError, useT } from "./LocaleProvider";

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "").slice(0, 4);
}

export function ChangePinForm() {
  const t = useT();
  const localizeError = useLocalizeError();
  const networkError = t("Pas de connexion. Réessayez.", "No connection. Try again.");
  const [values, setValues] = useState({ currentPin: "", newPin: "", newPinConfirm: "" });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    startTransition(async () => {
      try {
        const result = await changePin(values);
        if (result.ok) {
          setValues({ currentPin: "", newPin: "", newPinConfirm: "" });
          setMessage({ ok: true, text: t("Votre code PIN a été changé.", "Your PIN code has been changed.") });
        } else {
          setMessage({ ok: false, text: localizeError(result.error) });
        }
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setMessage({ ok: false, text: networkError });
      }
    });
  }

  const fields = [
    { name: "currentPin", label: t("Code PIN actuel", "Current PIN code"), autoComplete: "current-password" },
    { name: "newPin", label: t("Nouveau code PIN", "New PIN code"), autoComplete: "new-password" },
    { name: "newPinConfirm", label: t("Confirmez le nouveau code PIN", "Confirm the new PIN code"), autoComplete: "new-password" },
  ] as const;

  return (
    <details className="carte repli">
      <summary className="titre-section">
        {t("Changer mon code PIN", "Change my PIN code")}
        <ChevronIcon />
      </summary>
      <form className="pile" onSubmit={submit}>
        {fields.map((field) => (
          <label className="champ" key={field.name}>
            {field.label}
            <input
              className="champ-pin"
              type="password"
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              required
              autoComplete={field.autoComplete}
              value={values[field.name]}
              onChange={(event) => setValues({ ...values, [field.name]: digitsOnly(event.target.value) })}
            />
          </label>
        ))}
        {message && (
          <p className={message.ok ? "avis" : "alerte"} role={message.ok ? "status" : "alert"}>
            {message.text}
          </p>
        )}
        <button type="submit" className="bouton bouton-secondaire" disabled={pending}>
          {pending ? t("Un instant…", "One moment…") : t("Changer le code PIN", "Change the PIN code")}
        </button>
      </form>
    </details>
  );
}

export function LogoutButton() {
  const t = useT();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function signOut() {
    setError(null);
    startTransition(async () => {
      try {
        await logout();
        await clearPageCache();
        window.location.assign("/connexion");
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setError(t("Pas de connexion. Réessayez.", "No connection. Try again."));
      }
    });
  }

  return (
    <>
      <button type="button" className="bouton bouton-danger" disabled={pending} onClick={signOut}>
        {t("Se déconnecter", "Log out")}
      </button>
      {error && (
        <p className="alerte" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
