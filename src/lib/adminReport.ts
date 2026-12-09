import { LEAGUES, type LeagueId, PROMOTE_AT, ROUND_LENGTH } from "./leagues";
import { TOTAL_DAYS, type ProgramState, formatDateLong } from "./program";
import { SILENT_AFTER_DAYS, daysSince } from "./progress";

export type ReportMember = {
  id: number;
  displayName: string;
  pseudo: string;
  readToday: boolean;
  upToDate: boolean;
  missed: number;
  lastCheckDate: string | null;
};

export type ReportInput = {
  state: ProgramState;
  today: string;
  members: readonly ReportMember[];
  formations: ReadonlyArray<{ n: number; count: number }>;
  installed: number;
  reminders: number;
  /** Noms notés par l'organisateur dans les fiches : les pseudos ne correspondent pas toujours à WhatsApp. */
  whatsappNames: ReadonlyMap<number, string>;
};

export function isSilent(member: Pick<ReportMember, "lastCheckDate">, state: ProgramState, today: string): boolean {
  if (state.phase === "before") return false;
  const since = daysSince(member.lastCheckDate, today);
  return since === null || since >= SILENT_AFTER_DAYS;
}

/** « Marie Ngo », ou « marie12 (pseudo) » quand l'organisateur n'a pas encore noté son nom WhatsApp. */
export function reportName(member: Pick<ReportMember, "id" | "displayName">, whatsappNames: ReadonlyMap<number, string>): string {
  return whatsappNames.get(member.id) ?? `${member.displayName} (pseudo)`;
}

/** Bilan à coller dans le groupe de coordination. Les noms n'y figurent que si l'organisateur le demande. */
export function buildReport(input: ReportInput): { text: string; namesLine: string | null } {
  const { state, today, members, whatsappNames } = input;
  const total = members.length;
  const lines: string[] = [];

  if (state.phase === "active") {
    lines.push(`Exercice de Prière · bilan du ${formatDateLong(today)} (jour ${state.day}/${TOTAL_DAYS})`);
    lines.push(`📖 Ont lu aujourd'hui : ${members.filter((member) => member.readToday).length} sur ${total}`);
  } else if (state.phase === "after") {
    lines.push(`Exercice de Prière · bilan du ${formatDateLong(today)} (programme terminé)`);
  } else {
    lines.push(`Exercice de Prière · bilan du ${formatDateLong(today)} (avant le lancement)`);
    lines.push(`👥 Inscrits : ${total}`);
  }

  const silent = members.filter((member) => isSilent(member, state, today));
  if (state.phase !== "before") {
    lines.push(`✅ À jour : ${members.filter((member) => member.upToDate).length}`);
    lines.push(`⏳ En retard : ${members.filter((member) => member.missed > 0).length}`);
    lines.push(`🔕 Rien coché depuis ${SILENT_AFTER_DAYS} jours : ${silent.length}`);
  }
  lines.push(`🔥 Formations terminées : ${input.formations.map((item) => `F${item.n} ${item.count}`).join(" · ")}`);
  lines.push(`📱 App installée : ${input.installed} · Rappels activés : ${input.reminders}`);

  const namesLine =
    silent.length > 0
      ? `Sans nouvelles depuis ${SILENT_AFTER_DAYS} jours : ${silent
          .map((member) => reportName(member, whatsappNames))
          .sort((a, b) => a.localeCompare(b, "fr"))
          .join(", ")}`
      : null;
  return { text: lines.join("\n"), namesLine };
}

export type RoundResultMember = { id: number; displayName: string; league: LeagueId; lastResult: "up" | "down" | "same" | null };

/**
 * Au début d'une manche, pour l'organisateur : qui est monté, qui est descendu, et un message de félicitations
 * à coller dans le groupe. Les noms sont ceux de WhatsApp quand ils sont notés.
 */
export function buildRoundResults(members: readonly RoundResultMember[], round: number, whatsappNames: ReadonlyMap<number, string>) {
  const name = (member: RoundResultMember) => whatsappNames.get(member.id) ?? member.displayName;
  const byName = (a: string, b: string) => a.localeCompare(b, "fr");
  const promoted = LEAGUES.map((league) => ({
    league: league.id,
    names: members.filter((member) => member.lastResult === "up" && member.league === league.id).map(name).sort(byName),
  })).filter((group) => group.names.length > 0);
  const relegated = members.filter((member) => member.lastResult === "down").map(name).sort(byName);

  const lines = [`🏆 Fin de la manche ${round - 1} !`];
  for (const group of promoted) {
    const league = LEAGUES.find((item) => item.id === group.league)?.name ?? group.league;
    lines.push(`Bravo à ${joinNames(group.names)}, qui ${group.names.length > 1 ? "montent" : "monte"} en ligue ${league} !`);
  }
  if (promoted.length === 0) lines.push("Personne n'est monté cette fois : la prochaine manche est la bonne !");
  lines.push(`La manche ${round} commence ce matin : tout le monde repart à 0. ${PROMOTE_AT} lectures sur ${ROUND_LENGTH} pour monter.`);
  return { promoted, relegated, message: lines.join("\n") };
}

function joinNames(names: readonly string[]): string {
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}` : names[0];
}
