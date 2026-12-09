"use client";

import { type FormEvent, useEffect, useState, useTransition } from "react";
import { login, register } from "@/app/connexion/actions";
import { reloadIfAppUpdated } from "./appUpdate";
import { clearPageCache } from "./clearPageCache";
import { useLocalizeError, useT } from "./LocaleProvider";

type Mode = "creer" | "connexion";

const KNOWN_KEY = "ep-deja-inscrit";

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "").slice(0, 4);
}

function PinField(props: { label: string; value: string; onChange: (value: string) => void; autoComplete: string }) {
  return (
    <label className="champ">
      {props.label}
      <input
        className="champ-pin"
        type="password"
        inputMode="numeric"
        pattern="[0-9]{4}"
        maxLength={4}
        required
        autoComplete={props.autoComplete}
        value={props.value}
        onChange={(event) => props.onChange(digitsOnly(event.target.value))}
      />
    </label>
  );
}

export function LoginForm({ supportUrl }: { supportUrl?: string }) {
  const t = useT();
  const localizeError = useLocalizeError();
  const [mode, setMode] = useState<Mode>("creer");
  const [pseudo, setPseudo] = useState("");
  const [pin, setPin] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [error, setError] = useState<{ text: string; suggest?: Mode } | null>(null);
  const [pending, startTransition] = useTransition();

  // Sur un téléphone déjà utilisé, on ouvre directement l'onglet de connexion.
  useEffect(() => {
    try {
      if (localStorage.getItem(KNOWN_KEY)) setMode("connexion");
    } catch {
      // Sans stockage local, l'onglet de création reste ouvert : l'autre est à un geste.
    }
  }, []);

  function switchTo(next: Mode) {
    setMode(next);
    setPin("");
    setPinConfirm("");
    setError(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const result = mode === "connexion" ? await login({ pseudo, pin }) : await register({ pseudo, pin, pinConfirm });
        if (!result.ok) {
          setPin("");
          setPinConfirm("");
          setError({ text: localizeError(result.error), suggest: result.suggest });
          return;
        }
        try {
          localStorage.setItem(KNOWN_KEY, "1");
        } catch {
          // Simple confort pour la prochaine visite.
        }
        await clearPageCache();
        // Navigation complète : le service worker garde ainsi la page pour le hors connexion.
        window.location.assign("/");
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setError({ text: t("Connexion impossible. Vérifiez votre réseau et réessayez.", "Could not connect. Check your network and try again.") });
      }
    });
  }

  return (
    <form className="carte pile" onSubmit={submit}>
      <div className="segments" role="tablist" aria-label={t("Accès au programme", "Access the programme")}>
        <button type="button" role="tab" data-mode="creer" aria-selected={mode === "creer"} onClick={() => switchTo("creer")}>
          {t("Créer un compte", "Create an account")}
        </button>
        <button type="button" role="tab" data-mode="connexion" aria-selected={mode === "connexion"} onClick={() => switchTo("connexion")}>
          {t("Me connecter", "Log in")}
        </button>
      </div>

      <label className="champ">
        {t("Pseudo", "Username")}
        <input
          type="text"
          required
          minLength={2}
          maxLength={30}
          autoComplete="username"
          autoCapitalize="words"
          value={pseudo}
          onChange={(event) => setPseudo(event.target.value)}
        />
        {mode === "creer" && (
          <span className="champ-aide">
            {t("Visible par le groupe. Prénom courant ? Ajoutez un détail : Paul D., Paul Douala…", "Visible to the group. Common first name? Add a detail: Paul D., Paul Douala…")}
          </span>
        )}
      </label>

      {mode === "connexion" ? (
        <PinField label={t("Code PIN", "PIN code")} value={pin} onChange={setPin} autoComplete="current-password" />
      ) : (
        <>
          <PinField label={t("Choisissez un code PIN à 4 chiffres", "Choose a 4-digit PIN code")} value={pin} onChange={setPin} autoComplete="new-password" />
          <PinField label={t("Confirmez le code PIN", "Confirm the PIN code")} value={pinConfirm} onChange={setPinConfirm} autoComplete="new-password" />
        </>
      )}

      {error && (
        <div className="alerte" role="alert">
          {error.text}
          {error.suggest && (
            <button type="button" className="alerte-action" onClick={() => switchTo(error.suggest as Mode)}>
              {error.suggest === "connexion" ? t("C'est mon compte : me connecter", "It's my account: log in") : t("Créer ce compte", "Create this account")}
            </button>
          )}
        </div>
      )}

      <button type="submit" className="bouton" disabled={pending}>
        {pending ? t("Un instant…", "One moment…") : mode === "connexion" ? t("Se connecter", "Log in") : t("Créer mon compte", "Create my account")}
      </button>

      {mode === "connexion" && (
        <p className="discret">
          {t("Code PIN oublié ou problème technique ?", "Forgot your PIN or a technical problem?")}{" "}
          {supportUrl ? (
            <a href={supportUrl} target="_blank" rel="noopener noreferrer">
              {t("Écrivez au support d'Exercice de Prière sur WhatsApp", "Message Exercice de Prière support on WhatsApp")}
            </a>
          ) : (
            t("Écrivez au support d'Exercice de Prière sur WhatsApp", "Message Exercice de Prière support on WhatsApp")
          )}
          {t(". En cas d'oubli, vous recevrez un code temporaire.", ". If you forgot it, you will receive a temporary code.")}
        </p>
      )}
    </form>
  );
}
