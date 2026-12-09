import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SCENES, SCENE_FILE_PATTERN, pastScenes, sceneOfDay } from "@/lib/scenes";

const active = (day: number) => ({ phase: "active", day }) as const;
let dir: string;

beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), "scenes-"));
  process.env.VIDEO_DIR = dir;
  writeFileSync(path.join(dir, "jour-13.mp4"), "video");
  writeFileSync(path.join(dir, "jour-13.jpg"), "image");
  writeFileSync(path.join(dir, "jour-14.mp4"), "video");
});
afterAll(() => {
  delete process.env.VIDEO_DIR;
  rmSync(dir, { recursive: true, force: true });
});

describe("Parole en Scène", () => {
  it("n'apparaît qu'à partir de son jour", () => {
    expect(sceneOfDay(13, active(12), "fr")).toBeNull();
    expect(sceneOfDay(13, active(13), "fr")).toMatchObject({ day: 13, titre: "La Samaritaine", reference: "Jean 4" });
    expect(sceneOfDay(13, { phase: "after" }, "fr")).not.toBeNull();
    expect(sceneOfDay(13, { phase: "before", daysUntilStart: 2 }, "fr")).toBeNull();
  });

  it("donne l'adresse versionnée de la vidéo et, s'il existe, de son image", () => {
    const scene = sceneOfDay(13, active(14), "en");
    expect(scene?.video).toMatch(/^\/video\/jour-13\.mp4\?v=[0-9a-z]+$/);
    expect(scene?.poster).toMatch(/^\/video\/jour-13\.jpg\?v=/);
    expect(scene?.titre).toBe("The Samaritan woman");
    expect(sceneOfDay(14, active(14), "fr")?.poster).toBeNull();
  });

  it("ignore un jour sans fiche ou sans fichier déposé", () => {
    expect(sceneOfDay(15, active(20), "fr")).toBeNull();
    delete (SCENES as Record<number, unknown>)[99];
    expect(sceneOfDay(99, active(45), "fr")).toBeNull();
  });

  it("liste les scènes parues, de la plus récente à la plus ancienne", () => {
    expect(pastScenes(active(13), "fr").map((s) => s.day)).toEqual([13]);
    expect(pastScenes(active(20), "fr").map((s) => s.day)).toEqual([14, 13]);
  });

  it("n'accepte que les noms de fichiers attendus", () => {
    expect(SCENE_FILE_PATTERN.test("jour-13.mp4")).toBe(true);
    expect(SCENE_FILE_PATTERN.test("jour-13.jpg")).toBe(true);
    expect(SCENE_FILE_PATTERN.test("../.env")).toBe(false);
    expect(SCENE_FILE_PATTERN.test("jour-13.mp4.bak")).toBe(false);
  });
});
