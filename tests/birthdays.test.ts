import { describe, expect, it } from "vitest";
import {
  BLESSINGS,
  birthdayGreeting,
  defaultFlyer,
  flyerFirstName,
  isBirthdayOn,
  isValidBirthday,
  nextBirthday,
  parseBirthday,
  toBirthday,
  upcomingBirthdays,
} from "@/lib/birthdays";
import { birthdaySchema } from "@/lib/validation";

describe("date d'anniversaire", () => {
  it("accepte les vraies dates, 29 février compris, et refuse les autres", () => {
    expect(isValidBirthday(2, 29)).toBe(true);
    expect(isValidBirthday(12, 31)).toBe(true);
    expect(isValidBirthday(2, 30)).toBe(false);
    expect(isValidBirthday(4, 31)).toBe(false);
    expect(isValidBirthday(13, 1)).toBe(false);
    expect(isValidBirthday(1.5, 3)).toBe(false);
  });

  it("se range sous la forme MM-JJ, sans l'année", () => {
    expect(toBirthday(3, 7)).toBe("03-07");
    expect(parseBirthday("11-24")).toEqual({ month: 11, day: 24 });
    expect(parseBirthday("02-30")).toBeNull();
    expect(parseBirthday(null)).toBeNull();
  });

  it("valide le formulaire, ou l'effacement", () => {
    expect(birthdaySchema.safeParse({ month: 11, day: 24 }).success).toBe(true);
    expect(birthdaySchema.safeParse(null).success).toBe(true);
    expect(birthdaySchema.safeParse({ month: 2, day: 31 }).success).toBe(false);
    expect(birthdaySchema.safeParse({ month: "11", day: 24 }).success).toBe(false);
  });
});

describe("prochain anniversaire", () => {
  it("compte aujourd'hui, puis passe à l'année suivante", () => {
    expect(nextBirthday("11-17", "2026-11-17")).toBe("2026-11-17");
    expect(nextBirthday("11-24", "2026-11-17")).toBe("2026-11-24");
    expect(nextBirthday("01-05", "2026-11-17")).toBe("2027-01-05");
    expect(isBirthdayOn("11-17", "2026-11-17")).toBe(true);
    expect(isBirthdayOn("11-18", "2026-11-17")).toBe(false);
  });

  it("fête le 29 février le 28 les années non bissextiles", () => {
    expect(nextBirthday("02-29", "2026-11-17")).toBe("2027-02-28");
    expect(nextBirthday("02-29", "2027-12-01")).toBe("2028-02-29");
  });

  it("liste les anniversaires jusqu'à la fin du programme, du plus proche au plus lointain", () => {
    const members = [
      { id: 1, birthday: "12-25" },
      { id: 2, birthday: "11-20" },
      { id: 3, birthday: null },
      { id: 4, birthday: "11-17" },
      { id: 5, birthday: "12-10" },
    ];
    const list = upcomingBirthdays(members, "2026-11-17", "2026-12-22");
    expect(list.map((item) => [item.member.id, item.inDays])).toEqual([
      [4, 0],
      [2, 3],
      [5, 23],
    ]);
  });
});

describe("flyer", () => {
  it("propose un modèle et un verset qui changent d'un membre à l'autre", () => {
    expect(defaultFlyer(4)).toEqual({ model: "editorial", blessing: 4 });
    expect(defaultFlyer(7)).toEqual({ model: "souvenir", blessing: 1 });
  });

  it("prend le prénom WhatsApp, sinon le pseudo", () => {
    expect(flyerFirstName("marie12", "Marie Ngo Bassa")).toBe("Marie");
    expect(flyerFirstName("marie12", null)).toBe("marie12");
    expect(flyerFirstName("marie12", "  ")).toBe("marie12");
  });

  it("a six bénédictions, chacune en français et en anglais", () => {
    expect(BLESSINGS).toHaveLength(6);
    for (const blessing of BLESSINGS) {
      expect(blessing.text.fr.length).toBeGreaterThan(20);
      expect(blessing.text.en.length).toBeGreaterThan(20);
      expect(blessing.ref.fr).not.toBe("");
      expect(blessing.ref.en).not.toBe("");
    }
  });

  it("souhaite l'anniversaire dans la langue du membre", () => {
    expect(birthdayGreeting("Marie", "fr").title).toBe("Joyeux anniversaire, Marie !");
    expect(birthdayGreeting("John", "en").title).toBe("Happy birthday, John!");
  });
});
