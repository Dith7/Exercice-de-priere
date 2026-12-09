"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { type ActionResult, setDayChecked, setFormationRead } from "@/app/(app)/actions";
import { reloadIfAppUpdated } from "./appUpdate";
import { useLocalizeError, useT } from "./LocaleProvider";
import { refreshFormationPages, refreshProgressPages } from "./OfflinePages";

const DAY_RESUME_KEY = "ep-pointage-a-reprendre";
const FORMATION_RESUME_KEY = "ep-formation-a-reprendre";

type SavedToggle = {
  id: number;
  checked: boolean;
  resumeKey: string;
  send: (next: boolean) => Promise<ActionResult>;
  onSaved: () => void;
};

/** L'état change tout de suite à l'écran et revient en arrière si le serveur n'a pas pu enregistrer. */
function useSavedToggle({ id, checked, resumeKey, send, onSaved }: SavedToggle) {
  const t = useT();
  const localizeError = useLocalizeError();
  const offlineError = t("Pas de connexion. Votre lecture n'a pas été enregistrée, réessayez.", "No connection. Your reading was not saved, please try again.");
  const [optimisticChecked, setOptimisticChecked] = useOptimistic(checked);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [celebrations, setCelebrations] = useState(0);

  function save(next: boolean) {
    setError(null);
    startTransition(async () => {
      setOptimisticChecked(next);
      try {
        const result = await send(next);
        if (result.ok) onSaved();
        else setError(localizeError(result.error));
      } catch (caught) {
        const remember = () => sessionStorage.setItem(resumeKey, JSON.stringify({ id, checked: next }));
        if (!reloadIfAppUpdated(caught, remember)) setError(offlineError);
      }
    });
  }

  function toggle() {
    if (pending) return;
    const next = !optimisticChecked;
    if (next) setCelebrations((count) => count + 1);
    save(next);
  }

  // Après un rechargement dû à une mise à jour, termine le pointage interrompu.
  useEffect(() => {
    let saved: { id?: unknown; checked?: unknown } | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(resumeKey) ?? "null");
      if (saved?.id !== id) return;
      sessionStorage.removeItem(resumeKey);
    } catch {
      return;
    }
    if (typeof saved.checked === "boolean") save(saved.checked);
    // À l'ouverture uniquement : save change à chaque rendu.
  }, []);

  return { checked: optimisticChecked, pending, error, toggle, celebrations };
}

export function useDayToggle(day: number, checked: boolean) {
  return useSavedToggle({
    id: day,
    checked,
    resumeKey: DAY_RESUME_KEY,
    send: (next) => setDayChecked({ day, checked: next }),
    onSaved: () => refreshProgressPages(day),
  });
}

export function useFormationToggle(formation: number, done: boolean) {
  return useSavedToggle({
    id: formation,
    checked: done,
    resumeKey: FORMATION_RESUME_KEY,
    send: (next) => setFormationRead({ formation, done: next }),
    onSaved: () => refreshFormationPages(formation),
  });
}
