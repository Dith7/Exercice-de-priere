"use client";

import { useEffect } from "react";
import { recordInstall } from "@/app/(app)/actions";
import { readStorage, writeStorage } from "./attention";
import { INSTALLED_KEY, isRunningInstalled } from "./InstallPrompt";

const REPORTED_KEY = "ep-installation-signalee";

/**
 * Relie l'installation au compte, dans les deux sens :
 * l'app ouverte depuis son icône (ou tout juste installée) le signale au serveur une fois,
 * et un compte qui l'a déjà installée ailleurs ne reçoit plus l'invitation dans ce navigateur.
 * Sur iPhone, l'app installée et Safari ne partagent rien : seul le compte fait le lien.
 */
export function InstallState({ installed }: { installed: boolean }) {
  useEffect(() => {
    if (installed) writeStorage(INSTALLED_KEY, "1");

    const report = () => {
      writeStorage(INSTALLED_KEY, "1");
      if (installed || readStorage(REPORTED_KEY) === "1") return;
      recordInstall()
        .then((result) => result.ok && writeStorage(REPORTED_KEY, "1"))
        .catch(() => undefined);
    };
    if (isRunningInstalled()) report();
    window.addEventListener("appinstalled", report);
    return () => window.removeEventListener("appinstalled", report);
  }, [installed]);
  return null;
}
