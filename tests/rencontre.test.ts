import { describe, expect, it } from "vitest";
import { DEFAULT_MEETING, csvCell, meetingMessages, meetingWhen, registrationSchema, teamLabel } from "@/lib/rencontre";

describe("meetingWhen", () => {
  it("écrit la date en français", () => {
    expect(meetingWhen(DEFAULT_MEETING, "fr")).toBe("mardi 22 décembre à 14h30");
  });
  it("écrit la date en anglais", () => {
    expect(meetingWhen(DEFAULT_MEETING, "en")).toContain("14:30");
    expect(meetingWhen(DEFAULT_MEETING, "en")).toContain("Tuesday");
  });
});

describe("registrationSchema", () => {
  const ok = { fullName: "Esther Mballa", phone: "+237 699 98 76 54", team: "paix", testimony: false, help: [] };
  it("accepte une inscription minimale", () => {
    expect(registrationSchema.safeParse(ok).success).toBe(true);
  });
  it("refuse un nom trop court et un numéro invalide", () => {
    expect(registrationSchema.safeParse({ ...ok, fullName: "Al" }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...ok, phone: "abc" }).success).toBe(false);
  });
  it("oublie le témoignage quand la réponse est non", () => {
    const r = registrationSchema.parse({ ...ok, testimony: false, testimonyText: "texte" });
    expect(r.testimonyText).toBeNull();
  });
  it("refuse une aide inconnue", () => {
    expect(registrationSchema.safeParse({ ...ok, help: ["cuisine"] }).success).toBe(false);
  });
  it("accepte les nattes comme aide", () => {
    expect(registrationSchema.parse({ ...ok, help: ["nattes", "accueil"] }).help).toEqual(["nattes", "accueil"]);
  });
  it("exige une team connue, ou aucune", () => {
    const { team: _team, ...sansTeam } = ok;
    expect(registrationSchema.safeParse(sansTeam).success).toBe(false);
    expect(registrationSchema.safeParse({ ...ok, team: "inconnue" }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...ok, team: "aucune" }).success).toBe(true);
    expect(registrationSchema.safeParse({ ...ok, team: "fidelite" }).success).toBe(true);
  });
});

describe("teamLabel", () => {
  it("écrit le nom de la team, ou rien si elle n'est pas indiquée", () => {
    expect(teamLabel("fidelite")).toBe("EDP FIDÉLITÉ");
    expect(teamLabel("aucune")).toBe("Aucune team");
    expect(teamLabel("aucune", "en")).toBe("No team");
    expect(teamLabel(null)).toBe("");
  });
});

describe("csvCell", () => {
  it("met les guillemets et double ceux du texte", () => {
    expect(csvCell('il a dit "viens"')).toBe('"il a dit ""viens"""');
  });
  it("neutralise les formules", () => {
    expect(csvCell("=SOMME(A1)")).not.toMatch(/^"=/);
  });
  it("laisse une cellule vide pour null", () => {
    expect(csvCell(null)).toBe('""');
  });
});

describe("meetingMessages", () => {
  it("donne trois messages avec le lieu et le lien", () => {
    const messages = meetingMessages(DEFAULT_MEETING, "https://exercice-de-priere.online");
    expect(messages).toHaveLength(3);
    expect(messages[0].text).toContain("Bois de Sainte Anastasie");
    expect(messages[0].text).toContain("https://exercice-de-priere.online/rencontre");
  });
});

describe("csvCell et téléphones", () => {
  it("garde un numéro international tel quel", () => {
    expect(csvCell("+237 690 11 22 33")).toBe('"+237 690 11 22 33"');
  });
  it("neutralise toujours une formule qui commence par +", () => {
    expect(csvCell("+SOMME(A1)")).toBe(`"'+SOMME(A1)"`);
  });
});
