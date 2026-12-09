"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { afterSplashDelay, readStorage, release, whenFree, writeStorage } from "./attention";
import { CloseIcon } from "./icons";
import { useT } from "./LocaleProvider";

const SLOT = "installation";
const LATER_KEY = "ep-installation-plus-tard";
const LATER_MS = 24 * 60 * 60 * 1000;
/** Posé quand l'app a été installée ou ouverte depuis son icône, ou quand le compte l'a déjà installée. */
export const INSTALLED_KEY = "ep-app-installee";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
declare global {
  interface Window {
    __epInstall?: InstallEvent;
  }
}

export function isRunningInstalled(): boolean {
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone;
  return window.matchMedia("(display-mode: standalone)").matches || standalone === true;
}

const knownInstalled = () => isRunningInstalled() || readStorage(INSTALLED_KEY) === "1";

/**
 * Ne s'affiche plus une fois l'app installée : ouverte depuis son icône, installée depuis ce navigateur,
 * ou déjà installée par ce compte sur un autre appareil (signalé par InstallState).
 *
 * Dès l'arrivée sur le lien, une notification dans la page invite à installer l'app.
 * Sur Android, le bouton ouvre la vraie fenêtre d'installation. Sur iPhone, Safari ne le permet pas :
 * le bouton mène aux explications. Une notification du téléphone demanderait une autorisation préalable.
 */
export function InstallPrompt() {
  const pathname = usePathname();
  const t = useT();
  const [visible, setVisible] = useState(false);
  const [canPrompt, setCanPrompt] = useState(false);

  useEffect(() => {
    if (knownInstalled() || !navigator.onLine) return;
    if (pathname === "/installer" || pathname === "/hors-ligne") return;
    if (Date.now() - Number(readStorage(LATER_KEY) ?? 0) < LATER_MS) return;

    const onPrompt = () => setCanPrompt(true);
    const onInstalled = () => {
      writeStorage(INSTALLED_KEY, "1");
      setVisible(false);
      release(SLOT);
    };
    if (window.__epInstall) setCanPrompt(true);
    window.addEventListener("ep-installation-possible", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    let cancelWait: (() => void) | undefined;
    const timer = setTimeout(() => {
      // Le compte a pu signaler entre-temps une installation sur un autre appareil.
      if (knownInstalled()) return;
      cancelWait = whenFree(SLOT, () => setVisible(true));
    }, afterSplashDelay());

    return () => {
      clearTimeout(timer);
      cancelWait?.();
      window.removeEventListener("ep-installation-possible", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [pathname]);

  function close() {
    writeStorage(LATER_KEY, String(Date.now()));
    setVisible(false);
    release(SLOT);
  }

  async function install() {
    const event = window.__epInstall;
    if (!event) return;
    await event.prompt();
    window.__epInstall = undefined;
    close();
  }

  if (!visible) return null;
  return (
    <div className="invitation" role="status">
      <img src="/icons/icon-192.png" alt="" width={40} height={40} />
      <div className="invitation-texte">
        <strong>{t("Installez l'app", "Install the app")}</strong>
        <span>{t("Elle marche même sans internet", "It works even without internet")}</span>
      </div>
      {canPrompt ? (
        <button type="button" className="invitation-action" onClick={install}>
          {t("Installer", "Install")}
        </button>
      ) : (
        <a className="invitation-action" href="/installer">
          {t("Comment\u00a0?", "How?")}
        </a>
      )}
      <button type="button" className="toast-fermer" aria-label={t("Plus tard", "Later")} onClick={close}>
        <CloseIcon />
      </button>
    </div>
  );
}
