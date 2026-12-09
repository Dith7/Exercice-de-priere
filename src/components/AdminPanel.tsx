"use client";

import { type FormEvent, useState, useTransition } from "react";
import { deleteEncouragement, publishEncouragement, unlockAdmin } from "@/app/(app)/admin/actions";
import type { LeagueId } from "@/lib/leagues";
import { TOTAL_DAYS } from "@/lib/program";
import { SILENT_AFTER_DAYS } from "@/lib/progress";
import { reloadIfAppUpdated } from "./appUpdate";
import { searchKey } from "./GroupBoard";
import { Avatar } from "./Avatar";
import { ChevronIcon, SearchIcon } from "./icons";

const NETWORK_ERROR = "Pas de connexion. Réessayez.";
const MESSAGE_MAX = 240;

export function AdminUnlockForm() {
  const [passphrase, setPassphrase] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const result = await unlockAdmin(passphrase);
        if (result.ok) window.location.reload();
        else setError(result.error ?? "Accès refusé.");
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setError(NETWORK_ERROR);
      }
    });
  }

  return (
    <form className="carte pile" onSubmit={submit}>
      <label className="champ">
        Phrase secrète
        <input
          type="password"
          required
          autoComplete="off"
          value={passphrase}
          onChange={(event) => setPassphrase(event.target.value)}
        />
      </label>
      {error && (
        <p className="alerte" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="bouton" disabled={pending}>
        {pending ? "Un instant…" : "Ouvrir"}
      </button>
    </form>
  );
}

export function AdminMessages({ messages }: { messages: { id: number; body: string; dateLabel: string }[] }) {
  const [body, setBody] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>, onDone?: () => void) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) onDone?.();
        else setError(result.error);
      } catch (caught) {
        if (!reloadIfAppUpdated(caught)) setError(NETWORK_ERROR);
      }
    });
  }

  return (
    <section className="carte pile" aria-label="Messages d'encouragement">
      <h2 className="titre-section">Message d&apos;encouragement</h2>
      <p className="discret">Le dernier message publié apparaît une fois sur le téléphone de chacun, pendant qu&apos;il fait défiler l&apos;app.</p>
      <form
        className="pile"
        onSubmit={(event) => {
          event.preventDefault();
          run(() => publishEncouragement(body), () => setBody(""));
        }}
      >
        <label className="champ">
          Votre message
          <textarea name="message" required rows={3} maxLength={MESSAGE_MAX} value={body} onChange={(event) => setBody(event.target.value)} />
          <span className="champ-aide chiffres">
            {body.length}/{MESSAGE_MAX} caractères
          </span>
        </label>
        {error && (
          <p className="alerte" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="bouton" disabled={pending}>
          {pending ? "Un instant…" : "Publier le message"}
        </button>
      </form>

      {messages.length > 0 && (
        <ul className="messages">
          {messages.map((message, index) => (
            <li key={message.id}>
              <div>
                <p>{message.body}</p>
                <span className="discret">
                  {message.dateLabel}
                  {index === 0 && " · affiché en ce moment"}
                </span>
              </div>
              {confirmId === message.id ? (
                <span className="messages-confirmer">
                  <button type="button" className="lien-bouton lien-danger" disabled={pending} onClick={() => run(() => deleteEncouragement(message.id), () => setConfirmId(null))}>
                    Confirmer la suppression
                  </button>
                  <button type="button" className="lien-bouton" onClick={() => setConfirmId(null)}>
                    Garder
                  </button>
                </span>
              ) : (
                <button type="button" className="lien-bouton lien-danger" disabled={pending} onClick={() => setConfirmId(message.id)}>
                  Supprimer
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export type AdminRow = {
  id: number;
  displayName: string;
  daysRead: number;
  league: LeagueId;
  missed: number;
  readToday: boolean;
  lastCheckLabel: string;
  /** Jours depuis le dernier pointage, null s'il n'y en a jamais eu. */
  silentDays: number | null;
  formations: number;
  whatsappName: string | null;
};

type Filter = "tous" | "silencieux" | "retard" | "aujourdhui";
const FILTERS: readonly Filter[] = ["tous", "silencieux", "retard", "aujourdhui"];

const isSilent = (row: AdminRow) => row.silentDays === null || row.silentDays >= SILENT_AFTER_DAYS;

export function AdminMembers({ rows, initialFilter }: { rows: AdminRow[]; initialFilter?: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>(FILTERS.find((item) => item === initialFilter) ?? "tous");

  /** Le filtre suit l'adresse : un lien depuis le bilan l'ouvre, et le retour arrière le retrouve. */
  function choose(next: Filter) {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === "tous") url.searchParams.delete("filtre");
    else url.searchParams.set("filtre", next);
    window.history.replaceState(null, "", url);
  }

  const key = searchKey(query);
  let visible = key
    ? rows.filter((row) => searchKey(row.displayName).includes(key) || (row.whatsappName !== null && searchKey(row.whatsappName).includes(key)))
    : rows;
  if (filter === "silencieux") visible = visible.filter(isSilent).sort((a, b) => (b.silentDays ?? Infinity) - (a.silentDays ?? Infinity));
  if (filter === "retard") visible = visible.filter((row) => row.missed > 0).sort((a, b) => b.missed - a.missed);
  if (filter === "aujourdhui") visible = visible.filter((row) => !row.readToday);

  const filters: { id: Filter; label: string }[] = [
    { id: "tous", label: `Tous (${rows.length})` },
    { id: "aujourdhui", label: `Pas lu aujourd'hui (${rows.filter((row) => !row.readToday).length})` },
    { id: "retard", label: `En retard (${rows.filter((row) => row.missed > 0).length})` },
    { id: "silencieux", label: `Rien coché depuis ${SILENT_AFTER_DAYS} jours (${rows.filter(isSilent).length})` },
  ];

  return (
    <>
      <h2 className="titre-section">Les membres</h2>
      <label className="recherche-zone">
        <SearchIcon />
        <input
          type="search"
          name="recherche-membre"
          className="recherche"
          placeholder="Pseudo ou nom WhatsApp…"
          aria-label="Rechercher un pseudo ou un nom WhatsApp"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="filtres" role="group" aria-label="Filtrer les membres">
        {filters.map((item) => (
          <button key={item.id} type="button" className="filtre" aria-pressed={filter === item.id} onClick={() => choose(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <section className="carte bloc" aria-live="polite">
        {visible.length === 0 ? (
          <p className="discret liste-vide">{key ? "Aucun membre ne correspond à cette recherche." : filter === "aujourdhui" ? "Tout le monde a lu aujourd'hui." : "Aucun membre ici."}</p>
        ) : (
          <ul className="admin-membres">
            {visible.map((row) => (
              <li key={row.id}>
                <a className="admin-membre" href={`/admin/membres/${row.id}`}>
                  <Avatar name={row.displayName} league={row.league} />
                  <span className="admin-membre-corps">
                    <span className="admin-membre-haut">
                      <span className="admin-membre-nom">
                        <strong>{row.displayName}</strong>
                        {row.whatsappName && row.whatsappName !== row.displayName && <span className="discret">{row.whatsappName}</span>}
                      </span>
                      {row.missed > 0 ? (
                        <span className="pastille-etat" data-etat="retard">
                          {row.missed}&nbsp;j de retard
                        </span>
                      ) : (
                        <span className="pastille-etat" data-etat="ajour">
                          À jour
                        </span>
                      )}
                    </span>
                    <span className="admin-membre-progression">
                      <span className="barre" aria-hidden="true">
                        <span style={{ width: `${(row.daysRead / TOTAL_DAYS) * 100}%` }} />
                      </span>
                      <span className="chiffres">
                        {row.daysRead} sur {TOTAL_DAYS}
                      </span>
                    </span>
                    <span className="admin-membre-bas discret">
                      {row.lastCheckLabel}
                      {row.readToday && ", a lu aujourd'hui"}
                    </span>
                  </span>
                  <ChevronIcon />
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
