import { describe, expect, it } from "vitest";
import { buildReport, buildRoundResults, isSilent, reportName } from "@/lib/adminReport";

const member = (id: number, displayName: string, extra: Partial<{ readToday: boolean; upToDate: boolean; missed: number; lastCheckDate: string | null }> = {}) => ({
  id,
  displayName,
  pseudo: displayName.toLowerCase(),
  readToday: false,
  upToDate: false,
  missed: 0,
  lastCheckDate: null,
  ...extra,
});

const base = {
  state: { phase: "active", day: 5 } as const,
  today: "2026-11-12",
  formations: [
    { n: 1, count: 3 },
    { n: 2, count: 2 },
    { n: 3, count: 1 },
  ],
  installed: 2,
  reminders: 3,
};

describe("bilan du jour", () => {
  const members = [
    member(1, "Zoé", { readToday: true, upToDate: true, lastCheckDate: "2026-11-12" }),
    member(2, "marie12", { missed: 2, lastCheckDate: "2026-11-09" }),
    member(3, "Paul", { missed: 4, lastCheckDate: null }),
    member(4, "Anne", { missed: 1, lastCheckDate: "2026-11-11" }),
  ];

  it("donne les chiffres du jour, sans aucun nom par défaut", () => {
    const { text } = buildReport({ ...base, members, whatsappNames: new Map() });
    expect(text).toBe(
      [
        "Exercice de Prière · bilan du jeudi 12 novembre (jour 5/45)",
        "📖 Ont lu aujourd'hui : 1 sur 4",
        "✅ À jour : 1",
        "⏳ En retard : 3",
        "🔕 Rien coché depuis 3 jours : 2",
        "🔥 Formations terminées : F1 3 · F2 2 · F3 1",
        "📱 App installée : 2 · Rappels activés : 3",
      ].join("\n"),
    );
    expect(text).not.toMatch(/marie12|Paul/);
  });

  it("propose les noms WhatsApp notés, et signale un pseudo quand le nom manque", () => {
    const { namesLine } = buildReport({ ...base, members, whatsappNames: new Map([[2, "Marie Ngo"]]) });
    expect(namesLine).toBe("Sans nouvelles depuis 3 jours : Marie Ngo, Paul (pseudo)");
  });

  it("n'a pas de ligne de noms quand tout le monde donne des nouvelles", () => {
    expect(buildReport({ ...base, members: [members[0]], whatsappNames: new Map() }).namesLine).toBeNull();
  });

  it("reste simple avant le lancement", () => {
    const { text, namesLine } = buildReport({ ...base, state: { phase: "before", daysUntilStart: 2 }, today: "2026-11-06", members, whatsappNames: new Map() });
    expect(text).toMatch(/avant le lancement/);
    expect(text).toMatch(/Inscrits : 4/);
    expect(text).not.toMatch(/Rien coché/);
    expect(namesLine).toBeNull();
  });

  it("compte comme silencieux un membre sans pointage depuis 3 jours ou jamais", () => {
    const state = { phase: "active", day: 5 } as const;
    expect(isSilent({ lastCheckDate: "2026-11-10" }, state, "2026-11-12")).toBe(false);
    expect(isSilent({ lastCheckDate: "2026-11-09" }, state, "2026-11-12")).toBe(true);
    expect(isSilent({ lastCheckDate: null }, state, "2026-11-12")).toBe(true);
    expect(reportName({ id: 9, displayName: "jo" }, new Map())).toBe("jo (pseudo)");
  });
});

describe("résultats de la manche", () => {
  const row = (id: number, displayName: string, league: "bronze" | "argent" | "or" | "diamant", lastResult: "up" | "down" | "same" | null) => ({ id, displayName, league, lastResult });

  it("liste les promus par ligue, sous leur nom WhatsApp, et prépare les félicitations", () => {
    const members = [row(1, "zoe", "argent", "up"), row(2, "marc", "argent", "up"), row(3, "eve", "bronze", "same"), row(4, "ana", "argent", "up")];
    const result = buildRoundResults(members, 2, new Map([[2, "Marc Essomba"]]));
    expect(result.promoted).toEqual([{ league: "argent", names: ["ana", "Marc Essomba", "zoe"] }]);
    expect(result.relegated).toEqual([]);
    expect(result.message).toBe(
      "🏆 Fin de la manche 1 !\nBravo à ana, Marc Essomba et zoe, qui montent en ligue Argent !\nLa manche 2 commence ce matin : tout le monde repart à 0. 7 lectures sur 9 pour monter.",
    );
  });

  it("sépare les ligues et garde les descentes pour l'organisateur seul", () => {
    const members = [row(1, "zoe", "or", "up"), row(2, "marc", "argent", "up"), row(3, "eve", "bronze", "down")];
    const result = buildRoundResults(members, 3, new Map());
    expect(result.promoted.map((group) => group.league)).toEqual(["argent", "or"]);
    expect(result.relegated).toEqual(["eve"]);
    expect(result.message).toContain("Bravo à marc, qui monte en ligue Argent !\nBravo à zoe, qui monte en ligue Or !");
    expect(result.message).not.toContain("eve");
  });

  it("encourage quand personne n'est monté", () => {
    expect(buildRoundResults([row(1, "eve", "bronze", "same")], 2, new Map()).message).toContain("Personne n'est monté cette fois");
  });
});
