"use client";

import { useEffect, useState } from "react";
import { PROGRAM_START_INSTANT } from "@/lib/program";
import { useT } from "./LocaleProvider";

const TARGET = Date.parse(PROGRAM_START_INSTANT);
const RELOADED_KEY = "ep-rebours-recharge";

/** Une horloge de téléphone en avance ne doit pas provoquer un rechargement à chaque seconde. */
function reloadOnce() {
  try {
    if (sessionStorage.getItem(RELOADED_KEY)) return;
    sessionStorage.setItem(RELOADED_KEY, "1");
  } catch {
    return;
  }
  window.location.reload();
}

/** `initialNow` vient du serveur : le premier rendu est identique des deux côtés. */
export function Countdown({ initialNow }: { initialNow: number }) {
  const t = useT();
  const [now, setNow] = useState(initialNow);

  useEffect(() => {
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= TARGET) reloadOnce();
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const totalSeconds = Math.max(0, Math.floor((TARGET - now) / 1000));
  const units = [
    { value: Math.floor(totalSeconds / 86400), label: t("jour", "day") },
    { value: Math.floor((totalSeconds % 86400) / 3600), label: t("heure", "hour") },
    { value: Math.floor((totalSeconds % 3600) / 60), label: t("minute", "minute") },
  ];

  return (
    <div className="rebours" role="timer" aria-label={t("Temps restant avant le début du programme", "Time left before the programme starts")}>
      {units.map((unit) => (
        <div key={unit.label}>
          <strong>{unit.value}</strong>
          <span>
            {unit.label}
            {unit.value > 1 ? "s" : ""}
          </span>
        </div>
      ))}
    </div>
  );
}
