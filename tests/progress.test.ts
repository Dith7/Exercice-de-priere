import { describe, expect, it } from "vitest";
import { buildBoard, computeStreak, isUpToDate, missedDays, shareText } from "@/lib/progress";

const set = (...days: number[]) => new Set(days);

describe("série (R5)", () => {
  it("part du jour courant s'il est coché", () => expect(computeStreak(set(1, 2, 3), 3)).toBe(3));
  it("part de la veille s'il ne l'est pas", () => expect(computeStreak(set(1, 2), 3)).toBe(2));
  it("s'arrête au premier trou", () => expect(computeStreak(set(1, 3, 4), 4)).toBe(2));
  it("retombe à zéro si la veille manque", () => expect(computeStreak(set(1, 2), 4)).toBe(0));
  it("est rétablie par un rattrapage", () => expect(computeStreak(set(1, 2, 3, 4), 4)).toBe(4));
});

describe("à jour (R6)", () => {
  it("exige tous les jours jusqu'au jour courant", () => {
    expect(isUpToDate(set(1, 2, 3), 3)).toBe(true);
    expect(isUpToDate(set(1, 3), 3)).toBe(false);
    expect(isUpToDate(set(1, 2), 3)).toBe(false);
  });
  it("est faux avant le début du programme", () => expect(isUpToDate(set(), 0)).toBe(false));
});

describe("jours à rattraper (F2.7)", () => {
  it("ne compte pas le jour courant", () => {
    expect(missedDays(set(1), { phase: "active", day: 3 })).toEqual([2]);
    expect(missedDays(set(1, 2), { phase: "active", day: 3 })).toEqual([]);
  });
  it("compte tous les jours une fois le programme terminé", () => {
    const allButTwo = new Set(Array.from({ length: 43 }, (_, index) => index + 1));
    expect(missedDays(allButTwo, { phase: "after" })).toEqual([44, 45]);
  });
  it("est vide avant le début", () => expect(missedDays(set(), { phase: "before", daysUntilStart: 2 })).toEqual([]));
});

describe("partage WhatsApp (F7.1)", () => {
  it("reprend le texte du cahier quand le jour est coché", () => {
    const days = new Set(Array.from({ length: 18 }, (_, index) => index + 1));
    expect(shareText({ phase: "active", day: 18 }, days)).toBe("Jour 18 terminé, 18/45 — Exercice de Prière");
  });
  it("n'annonce pas un jour terminé s'il n'est pas coché", () => {
    expect(shareText({ phase: "active", day: 18 }, set(1, 2))).toBe("2/45 jours lus — Exercice de Prière");
  });
  it("célèbre la fin du Nouveau Testament, même lu en avance", () => {
    const all = new Set(Array.from({ length: 45 }, (_, index) => index + 1));
    const message = "J’ai lu tout le Nouveau Testament en 45 jours avec Exercice de Prière !";
    expect(shareText({ phase: "after" }, all)).toBe(message);
    expect(shareText({ phase: "active", day: 40 }, all)).toBe(message);
  });
});

describe("tableau du groupe (F4)", () => {
  const board = buildBoard(
    [
      { id: 1, displayName: "Zoé", pseudo: "zoé", days: [1, 2, 3], checkDates: ["2026-11-08", "2026-11-09", "2026-11-10"] },
      { id: 2, displayName: "Paul", pseudo: "paul", days: [1, 2], checkDates: ["2026-11-08", "2026-11-09"] },
      { id: 3, displayName: "Anne", pseudo: "anne", days: [1, 2], checkDates: ["2026-11-10", "2026-11-10"] },
      { id: 4, displayName: "Luc", pseudo: "luc", days: [], checkDates: [] },
    ],
    { phase: "active", day: 3 },
  );

  it("compte les points d'un jour lu en avance à sa date prévue", () => {
    const ahead = buildBoard([{ id: 5, displayName: "Eli", pseudo: "eli", days: [1, 2, 3, 4, 20], checkDates: Array(5).fill("2026-11-08") }], {
      phase: "active",
      day: 3,
    });
    expect(ahead.rows[0]).toMatchObject({ daysRead: 5, daysDue: 3, percent: 7, roundPoints: 3, upToDate: true });
  });

  it("ne fait pas passer devant celui qui a tout coché d'avance", () => {
    const all = Array.from({ length: 45 }, (_, index) => index + 1);
    const ahead = buildBoard(
      [
        { id: 6, displayName: "Bea", pseudo: "bea", days: all, checkDates: Array(45).fill("2026-11-08") },
        { id: 7, displayName: "Ada", pseudo: "ada", days: [1, 2, 3], checkDates: ["2026-11-08", "2026-11-09", "2026-11-10"] },
      ],
      { phase: "active", day: 3 },
    );
    expect(ahead.rows.map((row) => [row.displayName, row.daysDue, row.percent])).toEqual([
      ["Ada", 3, 7],
      ["Bea", 3, 7],
    ]);
    expect(ahead.averagePercent).toBe(7);
  });

  it("trie par progression décroissante, puis par pseudo", () => {
    expect(board.rows.map((row) => row.displayName)).toEqual(["Zoé", "Anne", "Paul", "Luc"]);
  });
  it("calcule les statistiques globales", () => {
    expect(board.memberCount).toBe(4);
    expect(board.upToDateCount).toBe(1);
    expect(board.averagePercent).toBe(4); // 7 jours lus sur 4 × 45
  });
  it("donne à l'organisateur le suivi de chacun", () => {
    expect(board.rows.map((row) => [row.displayName, row.readToday, row.missed, row.lastCheckDate])).toEqual([
      ["Zoé", true, 0, "2026-11-10"],
      ["Anne", false, 0, "2026-11-10"],
      ["Paul", false, 0, "2026-11-09"],
      ["Luc", false, 2, null],
    ]);
    expect(board.readTodayCount).toBe(1);
    expect(board.behindCount).toBe(1);
    expect(board.leagueCounts).toEqual({ bronze: 4, argent: 0, or: 0, diamant: 0 });
  });
  it("calcule la ligue et les points de la manche", () => {
    expect(board.rows[0]).toMatchObject({ league: "bronze", roundPoints: 3, zone: "haut" });
  });
  it("à égalité, ordonne par heure d'arrivée du jour, puis de la veille, puis par ordre alphabétique", () => {
    const member = (id: number, name: string, todayCheckedAt: number | null, yesterdayCheckedAt: number | null) => ({
      id, displayName: name, pseudo: name.toLowerCase(), days: [1, 2, 3], checkDates: ["2026-11-08", "2026-11-09", "2026-11-10"], todayCheckedAt, yesterdayCheckedAt,
    });
    // Zoé a coché aujourd'hui à 6 h, Anne à 7 h. Les autres pas encore (ou en avance) : l'ordre d'hier les départage,
    // et Bob et Carl, qui n'ont coché ni hier ni aujourd'hui le jour même, passent par ordre alphabétique.
    const tied = buildBoard(
      [member(1, "Carl", null, null), member(2, "Zoé", 6, 9), member(3, "Anne", 7, 1), member(4, "Bob", null, null), member(5, "Dan", null, 3), member(6, "Eve", null, 2)],
      { phase: "active", day: 3 },
    );
    expect(tied.rows.map((row) => [row.displayName, row.arrival])).toEqual([
      ["Zoé", 1],
      ["Anne", 2],
      ["Eve", 3],
      ["Dan", 4],
      ["Bob", 5],
      ["Carl", 6],
    ]);
    // Plus de jours lus passe toujours avant l'heure.
    const more = buildBoard([member(2, "Zoé", 6, 1), { ...member(4, "Paul", null, null), days: [1, 2, 3, 4] }], { phase: "active", day: 4 });
    expect(more.rows[0].displayName).toBe("Paul");
  });
  it("reste valide sans aucun membre", () => expect(buildBoard([], { phase: "active", day: 1 }).averagePercent).toBe(0));
});
