import { describe, expect, it } from "vitest";
import { checkDayFor, leagueMessage, leagueStatus, pointDayFor, roundLabel, roundNews, roundOfDay } from "@/lib/leagues";

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const active = (day: number) => ({ phase: "active", day }) as const;

describe("manches", () => {
  it("découpe les 45 jours en 5 manches de 9 jours", () => {
    expect([1, 9, 10, 18, 19, 45].map(roundOfDay)).toEqual([1, 1, 2, 2, 3, 5]);
  });

  it("ramène un pointage hors programme à la manche la plus proche", () => {
    expect(checkDayFor("2026-11-07")).toBe(1);
    expect(checkDayFor("2026-11-19")).toBe(12);
    expect(checkDayFor("2026-12-25")).toBe(45);
  });
});

describe("ligues", () => {
  it("place tout le monde en Bronze avant le début", () => {
    const status = leagueStatus([], { phase: "before", daysUntilStart: 2 });
    expect(status).toMatchObject({ league: "bronze", started: false, zone: null, points: 0 });
    expect(roundLabel(status)).toBe("Début le dimanche 8 novembre");
  });

  it("monte d'une ligue à la fin d'une manche réussie, jamais avant", () => {
    expect(leagueStatus(range(1, 9), active(9)).league).toBe("bronze");
    expect(leagueStatus(range(1, 9), active(10))).toMatchObject({ league: "argent", lastResult: "up", points: 0 });
  });

  it("monte à partir de 7 points, pas à 6", () => {
    expect(leagueStatus(range(1, 7), active(10)).league).toBe("argent");
    expect(leagueStatus(range(1, 6), active(10))).toMatchObject({ league: "bronze", lastResult: "same" });
  });

  it("atteint Diamant en lisant chaque jour, et y reste", () => {
    expect(leagueStatus(range(1, 27), active(28)).league).toBe("diamant");
    expect(leagueStatus(range(1, 45), { phase: "after" })).toMatchObject({ league: "diamant", lastResult: "same", finished: true });
  });

  it("descend sous 4 points, mais jamais sous Bronze", () => {
    const silverThenSlow = [...range(1, 9), ...range(10, 12)];
    expect(leagueStatus(silverThenSlow, active(19))).toMatchObject({ league: "bronze", lastResult: "down" });
    expect(leagueStatus([], active(19)).league).toBe("bronze");
  });

  it("se maintient entre 4 et 6 points", () => {
    expect(leagueStatus([...range(1, 9), ...range(10, 13)], active(19))).toMatchObject({ league: "argent", lastResult: "same" });
  });

  it("récompense le rattrapage : les pointages comptent dans la manche où ils sont faits", () => {
    // Rien en manche 1, puis neuf jours rattrapés le jour 12 : la manche 2 est réussie.
    const catchUp = Array.from({ length: 9 }, () => 12);
    expect(leagueStatus(catchUp, active(12))).toMatchObject({ league: "bronze", points: 9 });
    expect(leagueStatus(catchUp, active(19)).league).toBe("argent");
  });

  it("compte un jour lu en avance à sa date prévue, jamais avant", () => {
    expect(pointDayFor(12, "2026-11-09")).toBe(12); // jour 12 coché le jour 2
    expect(pointDayFor(3, "2026-11-19")).toBe(12); // jour 3 rattrapé le jour 12
    // Tout le programme coché le jour 2 : 2 points dans la manche en cours, pas 45.
    const allAtOnce = range(1, 45).map((day) => pointDayFor(day, "2026-11-09"));
    expect(leagueStatus(allAtOnce, active(2)).points).toBe(2);
    // Puis chaque manche se remplit à son rythme : Diamant au bout de trois manches, comme en lisant chaque jour.
    expect(leagueStatus(allAtOnce, active(28)).league).toBe("diamant");
  });

  it("ne monte que d'une ligue par manche", () => {
    expect(leagueStatus(Array.from({ length: 30 }, () => 5), active(10)).league).toBe("argent");
  });
});

describe("zones du classement", () => {
  it("juge au rythme attendu : personne n'est en danger en début de manche", () => {
    const silver = range(1, 9);
    expect(leagueStatus(silver, active(10)).zone).toBe("milieu");
    expect(leagueStatus([...silver, 10], active(10)).zone).toBe("haut");
  });

  it("signale le risque de descente en fin de manche", () => {
    expect(leagueStatus([...range(1, 9), 10], active(18)).zone).toBe("bas");
  });

  it("ne signale jamais de descente en Bronze", () => {
    expect(leagueStatus([], active(9)).zone).toBe("milieu");
  });

  it("n'affiche plus de zone une fois le programme terminé", () => {
    expect(leagueStatus(range(1, 45), { phase: "after" }).zone).toBeNull();
  });
});

describe("messages", () => {
  it("indique ce qu'il manque pour monter", () => {
    expect(leagueMessage(leagueStatus(range(1, 5), active(5)))).toBe("Encore 2 lectures pour monter en Argent.");
    expect(leagueMessage(leagueStatus(range(1, 6), active(6)))).toBe("Encore 1 lecture pour monter en Argent.");
    expect(leagueMessage(leagueStatus(range(1, 7), active(7)))).toBe("Bravo, vous montez en Argent à la fin de la manche !");
  });

  it("parle de maintien en Diamant", () => {
    expect(leagueMessage(leagueStatus(range(1, 27), active(28)))).toBe("Encore 4 lectures pour rester en Diamant.");
    expect(leagueMessage(leagueStatus(range(1, 31), active(31)))).toBe("Bravo, vous gardez votre place en Diamant !");
  });

  it("indique le temps restant dans la manche", () => {
    expect(roundLabel(leagueStatus([], active(12)))).toBe("Manche 2 sur 5, encore 6 jours");
    expect(roundLabel(leagueStatus([], active(17)))).toBe("Manche 2 sur 5, encore 1 jour");
    expect(roundLabel(leagueStatus([], active(18)))).toBe("Manche 2 sur 5, dernier jour");
  });
});

describe("résultat de la manche précédente", () => {
  it("garde les points et la ligue de la manche qui vient de finir", () => {
    expect(leagueStatus(range(1, 8), active(10))).toMatchObject({ previousPoints: 8, previousLeague: "bronze", lastResult: "up" });
    expect(leagueStatus([...range(1, 9), 10], active(19))).toMatchObject({ previousPoints: 1, previousLeague: "argent", lastResult: "down" });
    expect(leagueStatus(range(1, 5), active(9))).toMatchObject({ previousPoints: null, previousLeague: null });
  });

  it("annonce une montée avec les points gagnés", () => {
    expect(roundNews(leagueStatus(range(1, 9), active(10)))).toEqual({
      result: "up",
      title: "Promotion : ligue Argent !",
      body: "Bravo ! Avec 9 points sur la manche 1, vous montez en Argent. La manche 2 commence : tout le monde repart à 0.",
    });
    expect(roundNews(leagueStatus(range(1, 9), active(10), "en"), "en")?.title).toBe("Promotion: Silver league!");
  });

  it("annonce une descente sans reproche, avec la ligue à reconquérir", () => {
    expect(roundNews(leagueStatus([...range(1, 9), 10], active(19)))).toEqual({
      result: "down",
      title: "Manche 3 : une nouvelle chance",
      body: "Vous repartez en Bronze. Tout le monde repart à 0 : 7 lectures dans cette manche pour remonter en Argent.",
    });
  });

  it("explique la remise à zéro à ceux qui restent, sans parler de points quand il n'y en a pas", () => {
    expect(roundNews(leagueStatus(range(1, 6), active(10)))?.body).toBe(
      "6 points sur la manche 1 : vous restez en Bronze. Tout le monde repart à 0 : 7 lectures dans cette manche pour monter en Argent.",
    );
    expect(roundNews(leagueStatus([], active(10)))?.body).toBe("Tout le monde repart à 0 : 7 lectures dans cette manche pour monter en Argent.");
    expect(roundNews(leagueStatus(range(1, 1), active(10)))?.body).toMatch(/^1 point sur la manche 1/);
    expect(roundNews(leagueStatus(range(1, 36), active(37)))).toMatchObject({ result: "same", title: "Vous restez en Diamant" });
  });

  it("ne dit rien pendant la première manche, avant le début ni après la fin", () => {
    expect(roundNews(leagueStatus(range(1, 9), active(9)))).toBeNull();
    expect(roundNews(leagueStatus([], { phase: "before", daysUntilStart: 2 }))).toBeNull();
    expect(roundNews(leagueStatus(range(1, 45), { phase: "after" }))).toBeNull();
  });
});
