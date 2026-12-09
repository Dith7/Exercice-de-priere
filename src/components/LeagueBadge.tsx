import type { LeagueId } from "@/lib/leagues";

/** Bouclier de ligue. Le tracé et les couleurs sont repris sur l'image de partage. */
export const SHIELD_PATH = "M24 3l17 6v13c0 11-7 18-17 23C14 40 7 33 7 22V9z";
export const SHINE_PATH = "M24 9l11 4v9c0 7-4 12-11 16z";

export const LEAGUE_COLORS: Record<LeagueId, { main: string; shine: string }> = {
  bronze: { main: "#b4764a", shine: "#cf9770" },
  argent: { main: "#8c9ba3", shine: "#b4c0c6" },
  or: { main: "#e0a21a", shine: "#f4c75a" },
  diamant: { main: "#2496bd", shine: "#5cc3e2" },
};

export function LeagueBadge({ league, size = 40 }: { league: LeagueId; size?: number }) {
  const colors = LEAGUE_COLORS[league];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" style={{ flex: "none" }}>
      <path d={SHIELD_PATH} fill={colors.main} />
      <path d={SHINE_PATH} fill={colors.shine} />
    </svg>
  );
}
