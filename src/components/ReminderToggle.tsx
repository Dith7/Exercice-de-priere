"use client";

import { useEffect, useState } from "react";
import { removePushSubscription, savePushSubscription } from "@/app/(app)/actions";
import { reloadIfAppUpdated } from "./appUpdate";
import { BellIcon } from "./icons";
import { useLocalizeError, useT } from "./LocaleProvider";

type Status = "checking" | "unsupported" | "needs-install" | "denied" | "off" | "on";

function toKeyBytes(base64Url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(base64Url.length / 4) * 4, "=");
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

function isIos(): boolean {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isInstalled(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches;
}

export function ReminderToggle({ publicKey, compact = false }: { publicKey: string; compact?: boolean }) {
  const t = useT();
  const localizeError = useLocalizeError();
  const [status, setStatus] = useState<Status>("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function detect() {
      if (isIos() && !isInstalled()) return setStatus("needs-install");
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        return setStatus("unsupported");
      }
      if (Notification.permission === "denied") return setStatus("denied");
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();
      setStatus(subscription ? "on" : "off");
    }
    detect().catch(() => setStatus("off"));
  }, []);

  async function enable() {
    setBusy(true);
    setError(null);
    let subscription: PushSubscription | undefined;
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "off");
        return;
      }
      const registration = await navigator.serviceWorker.ready;
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: toKeyBytes(publicKey),
      });
      const result = await savePushSubscription(subscription.toJSON());
      if (!result.ok) {
        await subscription.unsubscribe();
        setError(localizeError(result.error));
        return;
      }
      setStatus("on");
    } catch (caught) {
      // Non enregistré côté serveur : l'appareil ne doit pas afficher des rappels activés.
      await subscription?.unsubscribe().catch(() => undefined);
      if (!reloadIfAppUpdated(caught)) setError(t("Impossible d'activer les rappels. Vérifiez votre connexion et réessayez.", "Could not turn on reminders. Check your connection and try again."));
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    setError(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const result = await removePushSubscription(subscription.endpoint);
        if (!result.ok) {
          setError(localizeError(result.error));
          return;
        }
        await subscription.unsubscribe();
      }
      setStatus("off");
    } catch (caught) {
      if (!reloadIfAppUpdated(caught)) setError(t("Impossible de désactiver les rappels. Vérifiez votre connexion et réessayez.", "Could not turn off reminders. Check your connection and try again."));
    } finally {
      setBusy(false);
    }
  }

  if (status === "checking" || (compact && status !== "off" && status !== "needs-install")) return null;

  const title = (
    <div className="carte-titre">
      <span className="pastille-icone">
        <BellIcon />
      </span>
      <h2 className="titre-section">{t("Rappel quotidien", "Daily reminder")}</h2>
    </div>
  );
  const intro = (
    <p className="discret">
      {t(
        "Le passage du jour à 5h30, et un petit rappel à 19h si vous n'avez pas encore coché (heure de Douala).",
        "Today's passage at 5:30 am, and a short reminder at 7 pm if you haven't ticked it yet (Douala time).",
      )}
    </p>
  );

  return (
    <section className="carte pile">
      {title}
      {status === "needs-install" && (
        <>
          <p className="discret">
            {t(
              "Sur iPhone, les rappels fonctionnent seulement si l'app est installée sur l'écran d'accueil (iOS 16.4 minimum).",
              "On iPhone, reminders only work if the app is installed on the home screen (iOS 16.4 or later).",
            )}
          </p>
          <a className="bouton bouton-secondaire" href="/installer">
            {t("Voir comment installer l'app", "See how to install the app")}
          </a>
        </>
      )}
      {status === "unsupported" && (
        <p className="discret">{t("Ce navigateur ne permet pas de recevoir les rappels. Sur Android, utilisez Chrome.", "This browser cannot receive reminders. On Android, use Chrome.")}</p>
      )}
      {status === "denied" && (
        <p className="discret">
          {t(
            "Les notifications sont bloquées pour ce site. Autorisez-les dans les réglages du navigateur, puis revenez ici.",
            "Notifications are blocked for this site. Allow them in your browser settings, then come back here.",
          )}
        </p>
      )}
      {status === "off" && (
        <>
          {intro}
          <button type="button" className="bouton" disabled={busy} onClick={enable}>
            {busy ? t("Activation…", "Turning on…") : t("Activer les rappels", "Turn on reminders")}
          </button>
        </>
      )}
      {status === "on" && (
        <>
          <p className="discret">
            {t(
              "Activés sur cet appareil : à 5h30, et à 19h si vous n'avez pas encore coché (heure de Douala).",
              "On for this device: at 5:30 am, and at 7 pm if you haven't ticked yet (Douala time).",
            )}
          </p>
          <button type="button" className="bouton bouton-secondaire" disabled={busy} onClick={disable}>
            {busy ? t("Désactivation…", "Turning off…") : t("Désactiver les rappels", "Turn off reminders")}
          </button>
        </>
      )}
      {error && (
        <p className="alerte" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
