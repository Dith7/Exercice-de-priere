import { and, eq, getTableColumns, inArray, isNull } from "drizzle-orm";
import webpush from "web-push";
import { db } from "./db";
import { formationProgress, members, progress, pushSubscriptions, reminderRuns } from "./db/schema";
import { birthdayGreeting, isBirthdayOn } from "./birthdays";
import { checkDate, getReading } from "./data";
import { ROUND_LENGTH, leagueStatus, pointDayFor, roundNews } from "./leagues";
import { FORMATIONS, formationShortTitle } from "./formations";
import { type Locale, isLocale, passageLabel } from "./i18n";
import { getProgramState, programToday } from "./program";
import { sceneOfDay } from "./scenes";
import { missedDays } from "./progress";
import { meetingWhen } from "./rencontre";
import { getMeetingSettings, registeredMemberIds } from "./rencontreData";

const TTL_SECONDS = 12 * 60 * 60;
const CONCURRENCY = 20;

export type ReminderMoment = "matin" | "soir";

type Subscription = typeof pushSubscriptions.$inferSelect;
type Delivery = { sent: number; removed: number; failed: number };

export type ReminderResult =
  | { status: "skipped"; reason: "hors-programme" | "deja-envoye" }
  | ({ status: "sent"; moment: ReminderMoment; day: number } & Delivery);

/** Annonce le matin de l'ouverture, relance le soir pour ceux qui ne l'ont pas encore lue. */
export type FormationMoment = "annonce" | "relance";

export type FormationReminderResult =
  | { status: "skipped"; reason: "pas-de-formation" | "deja-envoye" }
  | ({ status: "sent"; formation: number } & Delivery);

export type CatchUpResult =
  | { status: "skipped"; reason: "hors-programme" | "deja-envoye" }
  | ({ status: "sent"; day: number } & Delivery);

export type RoundResult =
  | { status: "skipped"; reason: "pas-de-nouvelle-manche" | "deja-envoye" }
  | ({ status: "sent"; round: number } & Delivery);

export type BirthdayResult =
  | { status: "skipped"; reason: "hors-programme" | "deja-envoye" }
  | ({ status: "sent"; day: number; members: number } & Delivery);

export function catchUpMessage(missed: number, locale: Locale = "fr"): string {
  if (locale === "en") {
    return missed > 1 ? `You have ${missed} days to catch up. The calendar is waiting for you, at your own pace.` : "You have 1 day to catch up. The calendar is waiting for you, at your own pace.";
  }
  return missed > 1 ? `Vous avez ${missed} jours à rattraper. Le calendrier vous attend, à votre rythme.` : "Vous avez 1 jour à rattraper. Le calendrier vous attend, à votre rythme.";
}

/** Langue de chaque membre ; sans choix enregistré, le français. */
async function memberLocales(): Promise<Map<number, Locale>> {
  const rows = await db.select({ id: members.id, locale: members.locale }).from(members);
  return new Map(rows.map((row) => [row.id, isLocale(row.locale) ? row.locale : "fr"]));
}

/** Un envoi par langue : chacun reçoit le message dans la sienne. */
async function deliverByLocale(subscriptions: Subscription[], payloadFor: (locale: Locale) => string, label: string): Promise<Delivery> {
  const locales = await memberLocales();
  const total: Delivery = { sent: 0, removed: 0, failed: 0 };
  for (const locale of ["fr", "en"] as const) {
    const group = subscriptions.filter((subscription) => (locales.get(subscription.memberId) ?? "fr") === locale);
    if (group.length === 0) continue;
    const result = await deliver(group, payloadFor(locale), label);
    total.sent += result.sent;
    total.removed += result.removed;
    total.failed += result.failed;
  }
  return total;
}

function setVapid() {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "",
    process.env.VAPID_PUBLIC_KEY ?? "",
    process.env.VAPID_PRIVATE_KEY ?? "",
  );
}

/** Envoie à chaque abonnement et supprime ceux qui n'existent plus (F5.6). */
async function deliver(subscriptions: Subscription[], payload: string, label: string): Promise<Delivery> {
  const expired: number[] = [];
  let sent = 0;
  let failed = 0;

  for (let start = 0; start < subscriptions.length; start += CONCURRENCY) {
    await Promise.all(
      subscriptions.slice(start, start + CONCURRENCY).map(async (subscription) => {
        try {
          await webpush.sendNotification(
            { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
            payload,
            { TTL: TTL_SECONDS, urgency: "high" },
          );
          sent += 1;
        } catch (error) {
          // F5.6 : 404 et 410 signifient que l'abonnement n'existe plus.
          const statusCode = (error as { statusCode?: number }).statusCode;
          if (statusCode === 404 || statusCode === 410) {
            expired.push(subscription.id);
          } else {
            failed += 1;
            console.error(`${label} non envoyé (abonnement ${subscription.id}) :`, statusCode ?? error);
          }
        }
      }),
    );
  }

  if (expired.length > 0) await db.delete(pushSubscriptions).where(inArray(pushSubscriptions.id, expired));
  return { sent, removed: expired.length, failed };
}

/** Matin : tous les abonnés (F5.2). Soir : seulement ceux qui n'ont pas coché le jour (F7.2). */
function recipients(moment: ReminderMoment, day: number) {
  const columns = getTableColumns(pushSubscriptions);
  if (moment === "matin") return db.select(columns).from(pushSubscriptions);
  return db
    .select(columns)
    .from(pushSubscriptions)
    .leftJoin(progress, and(eq(progress.memberId, pushSubscriptions.memberId), eq(progress.day, day)))
    .where(isNull(progress.day));
}

export async function sendDailyReminder(moment: ReminderMoment = "matin"): Promise<ReminderResult> {
  const state = getProgramState();
  if (state.phase !== "active") return { status: "skipped", reason: "hors-programme" };

  // La configuration et le plan sont vérifiés AVANT de réserver l'envoi : une erreur ici
  // laisse le jour libre, et le rappel peut être relancé une fois le problème corrigé.
  setVapid();
  const reading = await getReading(state.day);

  const claimed = await db
    .insert(reminderRuns)
    .values({ day: state.day, moment })
    .onConflictDoNothing()
    .returning({ day: reminderRuns.day });
  if (claimed.length === 0) return { status: "skipped", reason: "deja-envoye" };

  const payloadFor = (locale: Locale) => {
    const passage = passageLabel(reading.passage, locale);
    const body =
      locale === "en"
        ? moment === "matin"
          ? `Day ${state.day} — ${passage}`
          : `Day ${state.day} not ticked yet — ${passage}`
        : moment === "matin"
          ? `Jour ${state.day} — ${passage}`
          : `Jour ${state.day} pas encore coché — ${passage}`;
    // Le matin, la vidéo « Parole en Scène » du jour est annoncée quand elle est en ligne.
    const scene = moment === "matin" ? sceneOfDay(state.day, state, locale) : null;
    if (scene) return JSON.stringify({ title: "Exercice de Prière", body: `${body} · Parole en Scène : ${scene.titre}`, url: `/lire/${state.day}` });
    return JSON.stringify({ title: "Exercice de Prière", body, url: "/" });
  };

  const subscriptions = await recipients(moment, state.day);
  return { status: "sent", moment, day: state.day, ...(await deliverByLocale(subscriptions, payloadFor, "Rappel")) };
}

/**
 * Le jour où une formation s'ouvre : prévient les membres qui ne l'ont pas encore marquée comme lue,
 * le matin (annonce) puis le soir (relance). Les autres jours, rien n'est envoyé.
 */
export async function sendFormationReminder(moment: FormationMoment = "annonce"): Promise<FormationReminderResult> {
  const formation = FORMATIONS.find((item) => item.ouverture === programToday());
  if (!formation) return { status: "skipped", reason: "pas-de-formation" };

  setVapid();

  // reminder_runs sert aussi de verrou ici : day porte le numéro de la formation (1 à 3),
  // qui existe toujours dans readings, et les moments « formation » et « formation-relance »
  // le distinguent des rappels de lecture.
  const claimed = await db
    .insert(reminderRuns)
    .values({ day: formation.n, moment: moment === "annonce" ? "formation" : "formation-relance" })
    .onConflictDoNothing()
    .returning({ day: reminderRuns.day });
  if (claimed.length === 0) return { status: "skipped", reason: "deja-envoye" };

  const payloadFor = (locale: Locale) => {
    const title = formationShortTitle(formation, locale);
    const en = locale === "en";
    return JSON.stringify(
      moment === "annonce"
        ? {
            title: en ? `Training ${formation.n} is open` : `Formation ${formation.n} ouverte`,
            body: en ? `${title} · ${formation.minutes} minutes to prepare for the journey` : `${title} · ${formation.minutes} minutes pour se préparer au voyage`,
            url: `/formations/${formation.n}`,
          }
        : {
            title: en ? `Training ${formation.n}: there is still time` : `Formation ${formation.n} : il est encore temps`,
            body: en ? `${title} · ${formation.minutes} minutes are enough, tonight` : `${title} · ${formation.minutes} minutes suffisent, ce soir`,
            url: `/formations/${formation.n}`,
          },
    );
  };
  const subscriptions = await db
    .select(getTableColumns(pushSubscriptions))
    .from(pushSubscriptions)
    .leftJoin(
      formationProgress,
      and(eq(formationProgress.memberId, pushSubscriptions.memberId), eq(formationProgress.formation, formation.n)),
    )
    .where(isNull(formationProgress.formation));
  return { status: "sent", formation: formation.n, ...(await deliverByLocale(subscriptions, payloadFor, `Formation (${moment})`)) };
}

export async function deleteSubscription(memberId: number, endpoint: string): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(and(eq(pushSubscriptions.memberId, memberId), eq(pushSubscriptions.endpoint, endpoint)));
}

/**
 * Le dimanche à 17h : un mot à ceux qui ont des jours passés non cochés, avec leur nombre exact.
 * Ceux qui sont à jour ne reçoivent rien.
 */
export async function sendCatchUpReminder(): Promise<CatchUpResult> {
  const state = getProgramState();
  if (state.phase !== "active") return { status: "skipped", reason: "hors-programme" };

  setVapid();
  const claimed = await db
    .insert(reminderRuns)
    .values({ day: state.day, moment: "rattrapage" })
    .onConflictDoNothing()
    .returning({ day: reminderRuns.day });
  if (claimed.length === 0) return { status: "skipped", reason: "deja-envoye" };

  const [subscriptions, checks] = await Promise.all([
    db.select(getTableColumns(pushSubscriptions)).from(pushSubscriptions),
    db.select({ memberId: progress.memberId, day: progress.day }).from(progress),
  ]);
  const checked = new Map<number, Set<number>>();
  for (const row of checks) checked.set(row.memberId, (checked.get(row.memberId) ?? new Set()).add(row.day));

  // Même message pour ceux qui ont le même nombre de jours à rattraper.
  const byCount = new Map<number, Subscription[]>();
  for (const subscription of subscriptions) {
    const missed = missedDays(checked.get(subscription.memberId) ?? new Set(), state).length;
    if (missed > 0) byCount.set(missed, [...(byCount.get(missed) ?? []), subscription]);
  }

  const total: Delivery = { sent: 0, removed: 0, failed: 0 };
  for (const [missed, group] of byCount) {
    const result = await deliverByLocale(
      group,
      (locale) => JSON.stringify({ title: "Exercice de Prière", body: catchUpMessage(missed, locale), url: "/calendrier" }),
      "Rattrapage",
    );
    total.sent += result.sent;
    total.removed += result.removed;
    total.failed += result.failed;
  }
  return { status: "sent", day: state.day, ...total };
}

/**
 * Le premier jour d'une manche (à partir de la deuxième) : chacun reçoit son résultat, montée, maintien ou descente.
 * Les autres jours, rien n'est envoyé.
 */
export async function sendRoundReminder(): Promise<RoundResult> {
  const state = getProgramState();
  if (state.phase !== "active" || state.day === 1 || (state.day - 1) % ROUND_LENGTH !== 0) return { status: "skipped", reason: "pas-de-nouvelle-manche" };

  setVapid();
  const claimed = await db
    .insert(reminderRuns)
    .values({ day: state.day, moment: "manche" })
    .onConflictDoNothing()
    .returning({ day: reminderRuns.day });
  if (claimed.length === 0) return { status: "skipped", reason: "deja-envoye" };

  const [subscriptions, checks, locales] = await Promise.all([
    db.select(getTableColumns(pushSubscriptions)).from(pushSubscriptions),
    db.select({ memberId: progress.memberId, day: progress.day, date: checkDate }).from(progress),
    memberLocales(),
  ]);
  const pointDays = new Map<number, number[]>();
  for (const row of checks) pointDays.set(row.memberId, [...(pointDays.get(row.memberId) ?? []), pointDayFor(row.day, row.date)]);

  // Même message pour ceux qui ont le même résultat, dans la même langue.
  const byPayload = new Map<string, Subscription[]>();
  for (const subscription of subscriptions) {
    const locale = locales.get(subscription.memberId) ?? "fr";
    const news = roundNews(leagueStatus(pointDays.get(subscription.memberId) ?? [], state, locale), locale);
    if (!news) continue;
    const payload = JSON.stringify({ title: news.title, body: news.body, url: "/" });
    byPayload.set(payload, [...(byPayload.get(payload) ?? []), subscription]);
  }

  const total: Delivery = { sent: 0, removed: 0, failed: 0 };
  for (const [payload, group] of byPayload) {
    const result = await deliver(group, payload, "Manche");
    total.sent += result.sent;
    total.removed += result.removed;
    total.failed += result.failed;
  }
  return { status: "sent", round: Math.ceil(state.day / ROUND_LENGTH), ...total };
}

/** Le matin d'un anniversaire, pendant le programme : un mot à chaque membre qui fête le sien, dans sa langue. */
export async function sendBirthdayGreetings(): Promise<BirthdayResult> {
  const state = getProgramState();
  if (state.phase !== "active") return { status: "skipped", reason: "hors-programme" };

  setVapid();
  const claimed = await db
    .insert(reminderRuns)
    .values({ day: state.day, moment: "anniversaire" })
    .onConflictDoNothing()
    .returning({ day: reminderRuns.day });
  if (claimed.length === 0) return { status: "skipped", reason: "deja-envoye" };

  const today = programToday();
  const celebrated = (
    await db.select({ id: members.id, displayName: members.displayName, birthday: members.birthday, locale: members.locale }).from(members)
  ).filter((member) => isBirthdayOn(member.birthday, today));
  const total: Delivery = { sent: 0, removed: 0, failed: 0 };
  for (const member of celebrated) {
    const subscriptions = await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.memberId, member.id));
    if (subscriptions.length === 0) continue;
    const greeting = birthdayGreeting(member.displayName, isLocale(member.locale) ? member.locale : "fr");
    const result = await deliver(subscriptions, JSON.stringify({ ...greeting, url: "/" }), "Anniversaire");
    total.sent += result.sent;
    total.removed += result.removed;
    total.failed += result.failed;
  }
  return { status: "sent", day: state.day, members: celebrated.length, ...total };
}

export type MeetingReminderResult = { status: "skipped"; reason: string } | ({ status: "sent"; members: number } & Delivery);

/** La veille de la rencontre « Viens ! », le soir : un rappel aux inscrits, dans leur langue. Une seule fois. */
export async function sendMeetingReminder(): Promise<MeetingReminderResult> {
  const settings = await getMeetingSettings();
  if (settings.status === "attente") return { status: "skipped", reason: "inscriptions-non-lancees" };
  const tomorrow = new Date(`${programToday()}T12:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  if (tomorrow.toISOString().slice(0, 10) !== settings.date) return { status: "skipped", reason: "pas-la-veille" };

  const ids = await registeredMemberIds();
  if (ids.length === 0) return { status: "skipped", reason: "aucun-inscrit" };
  // La clé d'envoi unique réutilise le dernier jour du plan, qui existe toujours dans readings.
  const claimed = await db
    .insert(reminderRuns)
    .values({ day: 45, moment: `rencontre-${settings.date}` })
    .onConflictDoNothing()
    .returning({ day: reminderRuns.day });
  if (claimed.length === 0) return { status: "skipped", reason: "deja-envoye" };

  setVapid();
  const subscriptions = await db.select().from(pushSubscriptions).where(inArray(pushSubscriptions.memberId, ids));
  const payloadFor = (locale: Locale) =>
    JSON.stringify(
      locale === "en"
        ? { title: "“Viens !” is tomorrow", body: `See you ${meetingWhen(settings, "en")}, ${settings.place}. Your invitation card is in the app.`, url: "/rencontre" }
        : { title: "« Viens ! », c'est demain", body: `On vous attend ${meetingWhen(settings, "fr")}, ${settings.place}. Votre carte d'invitation est dans l'appli.`, url: "/rencontre" },
    );
  return { status: "sent", members: ids.length, ...(await deliverByLocale(subscriptions, payloadFor, "Rencontre")) };
}
