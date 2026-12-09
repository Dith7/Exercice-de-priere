import type { Locale } from "./i18n";

/**
 * Anniversaires : le membre indique s'il le veut son jour et son mois de naissance, jamais l'année.
 * Stockés sous la forme « MM-JJ ». Seuls le membre et l'organisateur les voient.
 */

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MS_PER_DAY = 86_400_000;

export function isValidBirthday(month: number, day: number): boolean {
  return Number.isInteger(month) && Number.isInteger(day) && month >= 1 && month <= 12 && day >= 1 && day <= DAYS_IN_MONTH[month - 1];
}

/** 3 et 7 → « 03-07 ». */
export function toBirthday(month: number, day: number): string {
  return `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseBirthday(value: string | null | undefined): { month: number; day: number } | null {
  const match = value?.match(/^(\d{2})-(\d{2})$/);
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  return isValidBirthday(month, day) ? { month, day } : null;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Date de l'anniversaire une année donnée ; le 29 février se fête le 28 les autres années. */
function dateInYear(birthday: { month: number; day: number }, year: number): string {
  const day = birthday.month === 2 && birthday.day === 29 && !isLeapYear(year) ? 28 : birthday.day;
  return `${year}-${String(birthday.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Prochain anniversaire à partir d'aujourd'hui inclus (dates AAAA-MM-JJ). */
export function nextBirthday(value: string | null | undefined, today: string): string | null {
  const birthday = parseBirthday(value);
  if (!birthday) return null;
  const year = Number(today.slice(0, 4));
  const thisYear = dateInYear(birthday, year);
  return thisYear >= today ? thisYear : dateInYear(birthday, year + 1);
}

export function isBirthdayOn(value: string | null | undefined, today: string): boolean {
  return nextBirthday(value, today) === today;
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MS_PER_DAY);
}

/** Anniversaires d'aujourd'hui jusqu'à `until` inclus, du plus proche au plus lointain. */
export function upcomingBirthdays<T extends { birthday: string | null }>(members: readonly T[], today: string, until: string) {
  return members
    .map((member) => ({ member, date: nextBirthday(member.birthday, today) }))
    .filter((item): item is { member: T; date: string } => item.date !== null && item.date <= until)
    .map((item) => ({ ...item, inDays: daysBetween(today, item.date) }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export type Blessing = { ref: Record<Locale, string>; text: Record<Locale, string> };

/** Bénédictions des flyers : Louis Segond 1910 en français, King James en anglais (domaine public). */
export const BLESSINGS: readonly Blessing[] = [
  {
    ref: { fr: "3 Jean 1.2", en: "3 John 1:2" },
    text: {
      fr: "Bien-aimé, je souhaite que tu prospères à tous égards et sois en bonne santé, comme prospère l'état de ton âme.",
      en: "Beloved, I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth.",
    },
  },
  {
    ref: { fr: "Nombres 6.24-25", en: "Numbers 6:24-25" },
    text: {
      fr: "Que l'Éternel te bénisse, et qu'il te garde ! Que l'Éternel fasse luire sa face sur toi, et qu'il t'accorde sa grâce !",
      en: "The LORD bless thee, and keep thee: the LORD make his face shine upon thee, and be gracious unto thee.",
    },
  },
  {
    ref: { fr: "Psaume 118.24", en: "Psalm 118:24" },
    text: {
      fr: "C'est ici la journée que l'Éternel a faite : qu'elle soit pour nous un sujet d'allégresse et de joie !",
      en: "This is the day which the LORD hath made; we will rejoice and be glad in it.",
    },
  },
  {
    ref: { fr: "Psaume 20.5", en: "Psalm 20:4" },
    text: {
      fr: "Qu'il te donne ce que ton cœur désire, et qu'il accomplisse tous tes desseins !",
      en: "Grant thee according to thine own heart, and fulfil all thy counsel.",
    },
  },
  {
    ref: { fr: "Lamentations 3.22-23", en: "Lamentations 3:22-23" },
    text: {
      fr: "Les bontés de l'Éternel ne sont pas épuisées, ses compassions ne sont pas à leur terme ; elles se renouvellent chaque matin. Oh ! que ta fidélité est grande !",
      en: "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.",
    },
  },
  {
    ref: { fr: "Jérémie 29.11", en: "Jeremiah 29:11" },
    text: {
      fr: "Car je connais les projets que j'ai formés sur vous, dit l'Éternel, projets de paix et non de malheur, afin de vous donner un avenir et de l'espérance.",
      en: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.",
    },
  },
];

export type FlyerModel = "editorial" | "souvenir";

/** Modèle et verset proposés d'office : ils changent d'un membre à l'autre. */
export function defaultFlyer(memberId: number): { model: FlyerModel; blessing: number } {
  return { model: memberId % 2 === 0 ? "editorial" : "souvenir", blessing: memberId % BLESSINGS.length };
}

/** Le prénom à mettre sur le flyer : le premier mot du nom WhatsApp, sinon le pseudo. */
export function flyerFirstName(displayName: string, whatsappName: string | null): string {
  const first = whatsappName?.trim().split(/\s+/)[0];
  return first || displayName;
}

export function birthdayGreeting(name: string, locale: Locale): { title: string; body: string } {
  return locale === "en"
    ? { title: `Happy birthday, ${name}!`, body: "The whole Exercice de Prière family rejoices with you and prays for you today." }
    : { title: `Joyeux anniversaire, ${name} !`, body: "Toute la famille Exercice de Prière se réjouit avec vous et prie pour vous aujourd'hui." };
}
