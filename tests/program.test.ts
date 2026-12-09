import { afterEach, describe, expect, it, vi } from "vitest";
import {
  dateOfDay,
  formatDateLong,
  formatDateShort,
  formatDayMonth,
  formatRange,
  getProgramState,
  canCheckDay,
  lastDueDay,
  programStateFor,
  todayInDouala,
} from "@/lib/program";

afterEach(() => vi.unstubAllEnvs());

describe("jour courant", () => {
  it("R1 : suit l'heure de Douala (UTC+1), pas l'heure UTC", () => {
    expect(todayInDouala(new Date("2026-11-07T22:59:59Z"))).toBe("2026-11-07");
    expect(todayInDouala(new Date("2026-11-07T23:00:00Z"))).toBe("2026-11-08");
  });

  it("R2 : jour N = 8 novembre + (N - 1)", () => {
    expect(dateOfDay(1)).toBe("2026-11-08");
    expect(dateOfDay(27)).toBe("2026-12-04");
    expect(dateOfDay(45)).toBe("2026-12-22");
  });

  it("distingue avant, pendant et après le programme", () => {
    expect(programStateFor("2026-11-07")).toEqual({ phase: "before", daysUntilStart: 1 });
    expect(programStateFor("2026-11-08")).toEqual({ phase: "active", day: 1 });
    expect(programStateFor("2026-12-22")).toEqual({ phase: "active", day: 45 });
    expect(programStateFor("2026-12-23")).toEqual({ phase: "after" });
  });

  it("donne le dernier jour échu", () => {
    expect(lastDueDay({ phase: "before", daysUntilStart: 2 })).toBe(0);
    expect(lastDueDay({ phase: "active", day: 12 })).toBe(12);
    expect(lastDueDay({ phase: "after" })).toBe(45);
  });

  it("R3 : dès le lancement, chaque jour se coche, en retard comme en avance", () => {
    expect(canCheckDay({ phase: "before", daysUntilStart: 2 }, 1)).toBe(false);
    expect([1, 2, 3, 45].map((day) => canCheckDay({ phase: "active", day: 2 }, day))).toEqual([true, true, true, true]);
    expect(canCheckDay({ phase: "after" }, 30)).toBe(true);
    expect([0, 46, 2.5].map((day) => canCheckDay({ phase: "active", day: 2 }, day))).toEqual([false, false, false]);
  });

  it("accepte une date forcée pour les tests", () => {
    vi.stubEnv("PROGRAM_TODAY_OVERRIDE", "2026-11-19");
    expect(getProgramState()).toEqual({ phase: "active", day: 12 });
  });
});

describe("affichage des dates", () => {
  it("écrit les dates en français", () => {
    expect(formatDateLong("2026-11-08")).toBe("dimanche 8 novembre");
    expect(formatDateShort("2026-11-08")).toBe("dim. 8 nov.");
    expect(formatDayMonth("2026-12-22")).toBe("22 décembre");
  });

  it("reprend les en-têtes de blocs du PDF", () => {
    expect(formatRange("2026-11-08", "2026-11-16")).toBe("8 – 16 nov.");
    expect(formatRange("2026-11-26", "2026-12-04")).toBe("26/11 – 4/12");
    expect(formatRange("2026-12-05", "2026-12-13")).toBe("5 – 13 déc.");
  });
});
