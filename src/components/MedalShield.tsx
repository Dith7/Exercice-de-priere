import { useId } from "react";
import type { LeagueId } from "@/lib/leagues";

/** Métal de chaque ligue : clair, moyen, sombre, liseré. */
const METALS: Record<LeagueId, [string, string, string, string]> = {
  bronze: ["#f0bf98", "#c17f50", "#8a532d", "#6b3d1f"],
  argent: ["#f4f7f8", "#b3bfc5", "#7b8b94", "#55646c"],
  or: ["#ffe08a", "#f0b429", "#c3860c", "#8f6107"],
  diamant: ["#a8e6f7", "#3fb0d6", "#1b7fa3", "#135d78"],
};

const SHIELD = "M60 8L102 22V56C102 84 84 102 60 114C36 102 18 84 18 56V22Z";
const RIM = "M60 17L94 28.5V56C94 78.5 80 93 60 104C40 93 26 78.5 26 56V28.5Z";
const BOOK = "M38 50c8-4 16-4 22 1c6-5 14-5 22-1v30c-8-4-16-4-22 1c-6-5-14-5-22-1z";

/** Grand bouclier de ligue, en métal, avec le livre ouvert : pour annoncer un résultat de manche. */
export function MedalShield({ league, size = 128 }: { league: LeagueId; size?: number }) {
  const id = `medaille-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [light, mid, dark, rim] = METALS[league];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" className="medaille">
      <defs>
        <linearGradient id={`${id}-metal`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <clipPath id={`${id}-forme`}>
          <path d={SHIELD} />
        </clipPath>
      </defs>
      <path d={SHIELD} fill={`url(#${id}-metal)`} stroke={rim} strokeWidth="4" strokeLinejoin="round" />
      <path d={RIM} fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />
      <path d={BOOK} fill="#fff" fillOpacity="0.92" />
      <path d="M60 51v30" stroke={dark} strokeWidth="2.5" strokeLinecap="round" />
      <g clipPath={`url(#${id}-forme)`}>
        <g transform="rotate(20 60 60)">
          <rect className="medaille-eclat" x="-70" y="-20" width="24" height="170" fill="#fff" opacity="0.55" />
        </g>
      </g>
    </svg>
  );
}
