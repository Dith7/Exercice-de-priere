import { describe, expect, it } from "vitest";
import {
  dayCheckSchema,
  encouragementSchema,
  isAllowedPushEndpoint,
  loginSchema,
  normalizePseudo,
  pinSchema,
  pseudoSchema,
  registerSchema,
} from "@/lib/validation";

describe("pseudo", () => {
  it("F1.2 : ignore la casse pour l'unicité", () => {
    expect(normalizePseudo(pseudoSchema.parse("Paul"))).toBe(normalizePseudo(pseudoSchema.parse("paul")));
  });
  it("F1.7 : conserve la casse saisie et nettoie les espaces", () => {
    expect(pseudoSchema.parse("  Jean   Paul ")).toBe("Jean Paul");
  });
  it("accepte les accents et refuse le reste", () => {
    expect(pseudoSchema.safeParse("Zoé-Marie").success).toBe(true);
    expect(pseudoSchema.safeParse("a").success).toBe(false);
    expect(pseudoSchema.safeParse("<script>").success).toBe(false);
    expect(pseudoSchema.safeParse("x".repeat(31)).success).toBe(false);
  });
});

describe("code PIN", () => {
  it("F1.1 : exige exactement 4 chiffres", () => {
    expect(pinSchema.safeParse("0123").success).toBe(true);
    for (const pin of ["123", "12345", "12a4", ""]) expect(pinSchema.safeParse(pin).success).toBe(false);
  });
  it("exige une confirmation identique à l'inscription", () => {
    expect(registerSchema.safeParse({ pseudo: "Paul", pin: "1234", pinConfirm: "1234" }).success).toBe(true);
    expect(registerSchema.safeParse({ pseudo: "Paul", pin: "1234", pinConfirm: "4321" }).success).toBe(false);
    expect(loginSchema.safeParse({ pseudo: "Paul", pin: "abcd" }).success).toBe(false);
  });
});

describe("message d'encouragement", () => {
  it("nettoie le texte et borne sa longueur", () => {
    expect(encouragementSchema.parse("  Courage à tous !  ")).toBe("Courage à tous !");
    expect(encouragementSchema.safeParse("   ").success).toBe(false);
    expect(encouragementSchema.safeParse("x".repeat(241)).success).toBe(false);
    expect(encouragementSchema.safeParse(42).success).toBe(false);
  });
});

describe("jour coché", () => {
  it("borne le jour entre 1 et 45", () => {
    expect(dayCheckSchema.safeParse({ day: 45, checked: true }).success).toBe(true);
    for (const day of [0, 46, 1.5]) expect(dayCheckSchema.safeParse({ day, checked: true }).success).toBe(false);
  });
});

describe("abonnement aux rappels", () => {
  it("accepte seulement les services de push des navigateurs", () => {
    expect(isAllowedPushEndpoint("https://fcm.googleapis.com/fcm/send/abc")).toBe(true);
    expect(isAllowedPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
    expect(isAllowedPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/abc")).toBe(true);
    expect(isAllowedPushEndpoint("http://fcm.googleapis.com/abc")).toBe(false);
    expect(isAllowedPushEndpoint("https://exemple.org/fcm.googleapis.com")).toBe(false);
    expect(isAllowedPushEndpoint("https://127.0.0.1/")).toBe(false);
  });
});
