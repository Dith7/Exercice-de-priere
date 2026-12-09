"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { LEAGUES, type LeagueId, type Zone, ROUND_LENGTH, leagueNameOf } from "@/lib/leagues";
import { useLocale, useT } from "./LocaleProvider";
import { TOTAL_DAYS } from "@/lib/program";
import { Avatar } from "./Avatar";
import { LeagueBadge } from "./LeagueBadge";
import { FlameIcon, SearchIcon } from "./icons";

export type GroupRow = {
  id: number;
  displayName: string;
  pseudo: string;
  daysRead: number;
  percent: number;
  streak: number;
  upToDate: boolean;
  league: LeagueId;
  roundPoints: number;
  zone: Zone | null;
  arrival: number;
};

type Tab = LeagueId | "tous";

export function searchKey(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

function zoneTitle(zone: Zone, league: LeagueId, locale: Locale): string {
  const en = locale === "en";
  const index = LEAGUES.findIndex((item) => item.id === league);
  const below = LEAGUES[index - 1] ? leagueNameOf(LEAGUES[index - 1].id, locale) : "";
  if (zone === "bas") return en ? `At risk of dropping to ${below}` : `Risque de descendre en ${below}`;
  if (zone === "milieu") return en ? "Can still speed up" : "Peut encore accélérer";
  if (!LEAGUES[index + 1]) return en ? "At the top" : "Au sommet";
  const above = leagueNameOf(LEAGUES[index + 1].id, locale);
  return en ? `On the way to ${above}` : `En route vers ${above}`;
}

function MemberRow({ row, myId, rank, mode }: { row: GroupRow; myId: number; rank?: number; mode: "ligue" | "total" }) {
  const t = useT();
  const width = mode === "ligue" ? Math.min(100, (row.roundPoints / ROUND_LENGTH) * 100) : row.percent;
  return (
    <li>
      <div className="membre" data-moi={row.id === myId}>
        {rank && <span className="rang">{rank}</span>}
        <Avatar name={row.displayName} league={row.league} />
        <div className="membre-corps">
          <div className="membre-haut">
            <span className="membre-nom">
              {row.displayName}
              {row.id === myId && t(" (vous)", " (you)")}
            </span>
            {row.upToDate && <span className="etiquette">{t("À jour", "Up to date")}</span>}
          </div>
          <div className="barre" aria-hidden="true">
            <span style={{ width: `${width}%` }} />
          </div>
          <div className="membre-bas">
            {mode === "ligue" ? (
              <span>
                {row.roundPoints} pt{row.roundPoints > 1 ? "s" : ""}
                {t(`, ${row.daysRead} jours lus`, `, ${row.daysRead} days read`)}
              </span>
            ) : (
              <span className="membre-ligue">
                <LeagueBadge league={row.league} size={18} />
                {t(`${row.daysRead} jours lus sur ${TOTAL_DAYS}`, `${row.daysRead} of ${TOTAL_DAYS} days read`)}
              </span>
            )}
            <span className="serie">
              <FlameIcon />
              {t("Série", "Streak")} : {row.streak}
            </span>
          </div>
        </div>
      </div>
    </li>
  );
}

export function GroupBoard({ rows, myId, myLeague, started }: { rows: GroupRow[]; myId: number; myLeague: LeagueId; started: boolean }) {
  const locale = useLocale();
  const t = useT();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>(started ? myLeague : "tous");
  const key = searchKey(query);

  const matches = key ? rows.filter((row) => searchKey(row.displayName).includes(key)) : rows;
  const inLeague = rows
    .filter((row) => row.league === tab)
    .sort((a, b) => b.roundPoints - a.roundPoints || b.daysRead - a.daysRead || a.arrival - b.arrival);

  const showFlat = Boolean(key) || tab === "tous";

  return (
    <>
      {started && (
        <div className="onglets" role="tablist" aria-label={t("Classement par ligue", "Ranking by league")}>
          {LEAGUES.map((league) => (
            <button key={league.id} type="button" role="tab" className="onglet" data-onglet={league.id} aria-selected={tab === league.id} onClick={() => setTab(league.id)}>
              <LeagueBadge league={league.id} size={34} />
              {leagueNameOf(league.id, locale)}
            </button>
          ))}
          <button type="button" role="tab" className="onglet" data-onglet="tous" aria-selected={tab === "tous"} onClick={() => setTab("tous")}>
            <span className="onglet-tous">{rows.length}</span>
            {t("Tous", "All")}
          </button>
        </div>
      )}

      <label className="recherche-zone">
        <SearchIcon />
        <input
          type="search"
          className="recherche"
          placeholder={t("Rechercher un nom", "Search a name")}
          aria-label={t("Rechercher un nom", "Search a name")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      <section className="carte bloc">
        {showFlat ? (
          matches.length === 0 ? (
            <p className="discret liste-vide">{t("Aucun nom ne correspond.", "No name matches.")}</p>
          ) : (
            <ul className="groupe-liste">
              {matches.map((row) => (
                <MemberRow key={row.id} row={row} myId={myId} mode="total" />
              ))}
            </ul>
          )
        ) : inLeague.length === 0 ? (
          <p className="discret liste-vide">{t("Personne dans cette ligue pour le moment.", "Nobody in this league yet.")}</p>
        ) : (
          <ul className="groupe-liste">
            {inLeague.map((row, index) => {
              const showTitle = row.zone && row.zone !== inLeague[index - 1]?.zone;
              return (
                <li key={row.id} className="groupe-tranche">
                  {showTitle && row.zone && <p className="zone-titre" data-zone={row.zone}>{zoneTitle(row.zone, row.league, locale)}</p>}
                  <ul className="groupe-liste">
                    <MemberRow row={row} myId={myId} rank={index + 1} mode="ligue" />
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
