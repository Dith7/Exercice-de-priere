import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Ces tests effacent les tables : ils tournent seulement sur la base désignée par TEST_DATABASE_URL.
const url = process.env.TEST_DATABASE_URL;

const push = vi.hoisted(() => ({ sendNotification: vi.fn(), setVapidDetails: vi.fn() }));
vi.mock("web-push", () => ({ default: push }));

async function load() {
  const [{ db, pool }, schema, attempts, reminders, data, plan, program, orm, migrator] = await Promise.all([
    import("@/lib/db"),
    import("@/lib/db/schema"),
    import("@/lib/login-attempts"),
    import("@/lib/reminders"),
    import("@/lib/data"),
    import("@/lib/plan"),
    import("@/lib/program"),
    import("drizzle-orm"),
    import("drizzle-orm/node-postgres/migrator"),
  ]);
  return { db, pool, schema, attempts, reminders, data, plan, program, orm, migrator };
}

describe.skipIf(!url)("avec une vraie base Postgres", () => {
  let lib: Awaited<ReturnType<typeof load>>;

  async function addMember(pseudo: string) {
    const [row] = await lib.db.insert(lib.schema.members).values({ pseudo, displayName: pseudo, pinHash: "x" }).returning();
    return row.id;
  }

  async function subscribe(memberId: number, endpoint: string) {
    await lib.db.insert(lib.schema.pushSubscriptions).values({ memberId, endpoint, p256dh: "k", auth: "a" });
  }

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19"; // jour 12
    lib = await load();
    await lib.migrator.migrate(lib.db, { migrationsFolder: "./drizzle" });
    await lib.db
      .insert(lib.schema.readings)
      .values(lib.plan.READING_PLAN.map((item, index) => ({ day: index + 1, date: lib.program.dateOfDay(index + 1), ...item })))
      .onConflictDoNothing();
  });

  beforeEach(async () => {
    push.sendNotification.mockReset();
    push.setVapidDetails.mockReset();
    await lib.db.execute(
      lib.orm.sql`TRUNCATE members, progress, push_subscriptions, login_attempts, reminder_runs, encouragements RESTART IDENTITY CASCADE`,
    );
  });

  afterAll(async () => {
    delete process.env.PROGRAM_TODAY_OVERRIDE;
    await lib?.pool.end();
  });

  describe("formations marquées comme lues", () => {
    it("enregistre sans doublon, annule, et reste séparé pour chaque membre", async () => {
      const [paul, marie] = [await addMember("paul"), await addMember("marie")];
      const at = new Date("2026-11-05T12:00:00+01:00");

      await lib.data.setFormationDone(paul, 1, true, at);
      await lib.data.setFormationDone(paul, 1, true, at);
      await lib.data.setFormationDone(paul, 2, true, at);
      expect([...(await lib.data.getFormationsDone(paul))].sort()).toEqual([1, 2]);
      expect((await lib.data.getFormationsDone(marie)).size).toBe(0);

      await lib.data.setFormationDone(paul, 1, false, at);
      expect([...(await lib.data.getFormationsDone(paul))]).toEqual([2]);
    });

    it("ne compte pas dans la progression du classement", async () => {
      const paul = await addMember("paul");
      await lib.data.setFormationDone(paul, 1, true, new Date());
      expect((await lib.data.getCheckedDays(paul)).size).toBe(0);
    });
  });

  describe("versets surlignés et favoris", () => {
    const jean = (verse: number) => ({ book: "Jean", chapter: 3, verse });
    const at = new Date("2026-11-09T12:00:00+01:00");

    it("change seulement ce qui est demandé, et oublie un verset sans couleur ni favori", async () => {
      const [paul, marie] = [await addMember("paul"), await addMember("marie")];
      await lib.data.setVerseMarks(paul, [jean(16), jean(17)], { color: "jaune" }, at);
      await lib.data.setVerseMarks(paul, [jean(16)], { favorite: true }, at);
      await lib.data.setVerseMarks(paul, [jean(16)], { color: "bleu" }, at);
      expect(await lib.data.getVerseMarks(paul, [{ book: "Jean", chapter: 3 }])).toEqual(
        expect.arrayContaining([
          { book: "Jean", chapter: 3, verse: 16, color: "bleu", favorite: true, note: null },
          { book: "Jean", chapter: 3, verse: 17, color: "jaune", favorite: false, note: null },
        ]),
      );
      expect(await lib.data.getAllVerseMarks(marie)).toEqual([]);

      await lib.data.setVerseMarks(paul, [jean(17)], { color: null }, at);
      await lib.data.setVerseMarks(paul, [jean(16)], { color: null }, at);
      expect(await lib.data.getAllVerseMarks(paul)).toEqual([{ book: "Jean", chapter: 3, verse: 16, color: null, favorite: true, note: null }]);
      await lib.data.setVerseMarks(paul, [jean(16)], { favorite: false }, at);
      expect(await lib.data.getAllVerseMarks(paul)).toEqual([]);
    });

    it("garde un verset qui n'a plus qu'une note, puis l'oublie quand la note est supprimée", async () => {
      const paul = await addMember("paul");
      await lib.data.setVerseMarks(paul, [jean(16)], { color: "rose" }, at);
      await lib.data.setVerseMarks(paul, [jean(16)], { note: "Dieu m'aime." }, at);
      await lib.data.setVerseMarks(paul, [jean(16)], { color: null }, at);
      expect(await lib.data.getAllVerseMarks(paul)).toEqual([{ book: "Jean", chapter: 3, verse: 16, color: null, favorite: false, note: "Dieu m'aime." }]);
      await lib.data.setVerseMarks(paul, [jean(16)], { note: null }, at);
      expect(await lib.data.getAllVerseMarks(paul)).toEqual([]);
    });

    it("ne renvoie que les chapitres de la page, et tout dans l'ordre de la Bible", async () => {
      const paul = await addMember("paul");
      await lib.data.setVerseMarks(paul, [{ book: "Romains", chapter: 8, verse: 28 }, jean(16), { book: "Matthieu", chapter: 5, verse: 9 }], { favorite: true }, at);
      expect((await lib.data.getVerseMarks(paul, [{ book: "Jean", chapter: 3 }])).map((mark) => mark.verse)).toEqual([16]);
      expect((await lib.data.getAllVerseMarks(paul)).map((mark) => mark.book)).toEqual(["Matthieu", "Jean", "Romains"]);
    });
  });

  describe("blocage après 5 erreurs (F1.6)", () => {
    it("autorise 5 essais puis bloque 15 minutes", async () => {
      const results = [];
      for (let index = 0; index < 6; index += 1) results.push(await lib.attempts.reserveAttempt("paul"));
      expect(results.slice(0, 5).every((result) => result.allowed)).toBe(true);
      expect(results[4]).toEqual({ allowed: true, remaining: 0 });
      expect(results[5]).toEqual({ allowed: false, minutesLeft: 15 });
    });

    it("ne dépasse pas la limite avec des requêtes simultanées", async () => {
      const results = await Promise.all(Array.from({ length: 20 }, () => lib.attempts.reserveAttempt("paul")));
      expect(results.filter((result) => result.allowed)).toHaveLength(5);
    });

    it("repart de zéro après un code correct", async () => {
      for (let index = 0; index < 4; index += 1) await lib.attempts.reserveAttempt("paul");
      await lib.attempts.clearAttempts("paul");
      expect(await lib.attempts.reserveAttempt("paul")).toEqual({ allowed: true, remaining: 4 });
    });

    it("rouvre l'accès une fois le délai écoulé", async () => {
      for (let index = 0; index < 6; index += 1) await lib.attempts.reserveAttempt("paul");
      await lib.db.execute(lib.orm.sql`UPDATE login_attempts SET locked_until = now() - interval '1 second'`);
      expect(await lib.attempts.reserveAttempt("paul")).toEqual({ allowed: true, remaining: 4 });
    });
  });

  describe("app installée", () => {
    it("garde la première date et compte les membres qui l'ont installée", async () => {
      const [paul] = [await addMember("paul"), await addMember("anne")];
      expect(await lib.data.countInstalled()).toBe(0);
      await lib.data.markInstalled(paul, new Date("2026-11-09T10:00:00Z"));
      await lib.data.markInstalled(paul, new Date("2026-11-10T10:00:00Z"));
      const [row] = await lib.db.select().from(lib.schema.members).where(lib.orm.eq(lib.schema.members.id, paul));
      expect(row.installedAt?.toISOString()).toBe("2026-11-09T10:00:00.000Z");
      expect(await lib.data.countInstalled()).toBe(1);
    });
  });

  describe("espace organisateur", () => {
    it("compte les membres actifs par date, et rassemble la fiche d'un membre", async () => {
      const [paul, anne] = [await addMember("paul"), await addMember("anne")];
      await lib.db.insert(lib.schema.progress).values([
        { memberId: paul, day: 1, checkedAt: new Date("2026-11-08T09:00:00+01:00") },
        { memberId: paul, day: 2, checkedAt: new Date("2026-11-08T21:00:00+01:00") },
        { memberId: anne, day: 1, checkedAt: new Date("2026-11-08T23:30:00+01:00") },
        { memberId: anne, day: 2, checkedAt: new Date("2026-11-09T07:00:00+01:00") },
      ]);
      const activity = await lib.data.getDailyActivity();
      expect(Object.fromEntries(activity)).toEqual({ "2026-11-08": 2, "2026-11-09": 1 });

      await lib.db.update(lib.schema.members).set({ whatsappName: "Paul K." }).where(lib.orm.eq(lib.schema.members.id, paul));
      await lib.data.setFormationDone(paul, 1, true, new Date());
      await subscribe(paul, "https://fcm.googleapis.com/p");
      const detail = await lib.data.getMemberDetail(paul);
      expect(detail).toMatchObject({ member: { pseudo: "paul", whatsappName: "Paul K." }, formations: [1], devices: 1 });
      expect(detail?.checks).toEqual([
        { day: 1, date: "2026-11-08" },
        { day: 2, date: "2026-11-08" },
      ]);
      expect(Object.fromEntries(await lib.data.getWhatsappNames())).toEqual({ [paul]: "Paul K." });
      expect(await lib.data.getMemberDetail(999999)).toBeNull();
    });
  });

  describe("rappels aux membres", () => {
    it("compte les membres, pas les appareils", async () => {
      const paul = await addMember("paul");
      await subscribe(paul, "https://fcm.googleapis.com/a");
      await subscribe(paul, "https://web.push.apple.com/b");
      expect(await lib.data.countMembersWithReminders()).toBe(1);
    });
  });

  describe("tableau du groupe", () => {
    it("assemble les jours cochés de chaque membre", async () => {
      const paul = await addMember("paul");
      await addMember("anne");
      await lib.db.insert(lib.schema.progress).values([1, 2].map((day) => ({ memberId: paul, day })));
      const board = await lib.data.getBoard({ phase: "active", day: 2 });
      expect(board.rows.map((row) => [row.pseudo, row.daysRead, row.upToDate])).toEqual([
        ["paul", 2, true],
        ["anne", 0, false],
      ]);
    });
  });

  describe("ligues", () => {
    it("compte les points selon la date de pointage, en heure de Douala", async () => {
      const paul = await addMember("paul");
      await lib.db.insert(lib.schema.progress).values([
        { memberId: paul, day: 1, checkedAt: new Date("2026-11-16T22:59:00Z") }, // 16 nov. 23h59 à Douala : jour 9, manche 1
        { memberId: paul, day: 2, checkedAt: new Date("2026-11-16T23:01:00Z") }, // 17 nov. 0h01 à Douala : jour 10, manche 2
      ]);
      const checks = await lib.data.getMemberChecks(paul);
      expect(checks.checkDates.sort()).toEqual(["2026-11-16", "2026-11-17"]);
      const board = await lib.data.getBoard({ phase: "active", day: 12 });
      expect(board.rows[0]).toMatchObject({ roundPoints: 1, league: "bronze", lastCheckDate: "2026-11-17" });
    });

    it("un jour décoché puis recoché garde sa première date : la ligue ne change pas après coup", async () => {
      const paul = await addMember("paul");
      const first = new Date("2026-11-10T08:00:00Z"); // jour 3, manche 1
      await lib.data.setDayCheck(paul, 3, true, first);
      await lib.data.setDayCheck(paul, 3, false, new Date("2026-11-19T08:00:00Z"));
      expect((await lib.data.getMemberChecks(paul)).checked.has(3)).toBe(false);
      await lib.data.setDayCheck(paul, 3, true, new Date("2026-11-19T09:00:00Z")); // jour 12, manche 2
      expect((await lib.data.getMemberChecks(paul)).checkDates).toEqual(["2026-11-10"]);
      // Répéter l'action ne change rien, et un jour jamais coché prend la date du pointage.
      await lib.data.setDayCheck(paul, 3, true, new Date("2026-11-19T10:00:00Z"));
      await lib.data.setDayCheck(paul, 4, true, new Date("2026-11-19T10:00:00Z"));
      expect((await lib.data.getMemberChecks(paul)).checkDates.sort()).toEqual(["2026-11-10", "2026-11-19"]);
      await lib.data.setDayCheck(paul, 5, false, new Date("2026-11-19T10:00:00Z"));
      expect((await lib.data.getMemberChecks(paul)).checked.size).toBe(2);
    });

    it("départage par l'heure du dernier pointage du jour, fait le jour même, puis par l'ordre de la veille", async () => {
      const [anne, marc, eva] = [await addMember("anne"), await addMember("marc"), await addMember("eva")];
      const tick = (memberId: number, day: number, at: string) => lib.data.setDayCheck(memberId, day, true, new Date(at));
      for (const memberId of [anne, marc, eva]) await tick(memberId, 10, "2026-11-17T08:00:00Z");
      // Jour 11 (18 nov.) : Eva arrive la première, puis Anne, puis Marc.
      await tick(eva, 11, "2026-11-18T05:00:00Z");
      await tick(anne, 11, "2026-11-18T06:00:00Z");
      await tick(marc, 11, "2026-11-18T07:00:00Z");
      await tick(eva, 12, "2026-11-18T09:00:00Z"); // le jour 12 coché la veille, en avance

      // Jour 12 (19 nov.), tôt le matin : Eva a déjà son point ; Anne et Marc gardent l'ordre d'hier.
      const morning = await lib.data.getBoard({ phase: "active", day: 12 });
      expect(morning.rows.map((row) => [row.pseudo, row.daysDue, row.arrival])).toEqual([
        ["eva", 3, 1],
        ["anne", 2, 2],
        ["marc", 2, 3],
      ]);

      await tick(marc, 12, "2026-11-19T05:30:00Z"); // 6h30 à Douala
      await tick(anne, 12, "2026-11-19T09:00:00Z"); // 10h
      const day = await lib.data.getBoard({ phase: "active", day: 12 });
      // Le jour même passe avant le jour coché en avance.
      expect(day.rows.map((row) => row.pseudo)).toEqual(["marc", "anne", "eva"]);

      // Marc décoche à 6h32 et recoche à 22h : il prend son nouveau rang, mais son point reste le même.
      await lib.data.setDayCheck(marc, 12, false, new Date("2026-11-19T05:32:00Z"));
      await tick(marc, 12, "2026-11-19T21:00:00Z");
      const evening = await lib.data.getBoard({ phase: "active", day: 12 });
      expect(evening.rows.map((row) => [row.pseudo, row.arrival])).toEqual([
        ["anne", 1],
        ["marc", 2],
        ["eva", 3],
      ]);
      expect(evening.rows.find((row) => row.pseudo === "marc")?.roundPoints).toBe(3);
    });
  });

  describe("messages d'encouragement", () => {
    it("renvoie le dernier message publié", async () => {
      expect(await lib.data.getLatestEncouragement()).toBeNull();
      await lib.db.insert(lib.schema.encouragements).values([{ body: "Premier" }, { body: "Second" }]);
      expect(await lib.data.getLatestEncouragement()).toMatchObject({ body: "Second" });
    });
  });

  describe("rappels", () => {
    it("F5.3 : le matin, envoie à tous le passage du jour", async () => {
      await subscribe(await addMember("paul"), "https://fcm.googleapis.com/a");
      await subscribe(await addMember("anne"), "https://fcm.googleapis.com/b");
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendDailyReminder("matin")).toMatchObject({ status: "sent", day: 12, sent: 2 });
      expect(JSON.parse(push.sendNotification.mock.calls[0][1]).body).toBe("Jour 12 — Luc 21–24 · Jean 1");
    });

    it("envoie chaque rappel dans la langue du membre", async () => {
      const paul = await addMember("paul");
      const john = await addMember("john");
      await lib.db.update(lib.schema.members).set({ locale: "en" }).where(lib.orm.eq(lib.schema.members.id, john));
      await subscribe(paul, "https://fcm.googleapis.com/paul");
      await subscribe(john, "https://fcm.googleapis.com/john");
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendDailyReminder("matin")).toMatchObject({ status: "sent", sent: 2 });
      const bodies = Object.fromEntries(push.sendNotification.mock.calls.map((call) => [call[0].endpoint.split("/").pop(), JSON.parse(call[1]).body]));
      expect(bodies).toEqual({ paul: "Jour 12 — Luc 21–24 · Jean 1", john: "Day 12 — Luke 21–24 · John 1" });
      expect(lib.reminders.catchUpMessage(3, "en")).toBe("You have 3 days to catch up. The calendar is waiting for you, at your own pace.");
    });

    it("F7.2 : le soir, n'envoie qu'à ceux qui n'ont pas coché le jour", async () => {
      const paul = await addMember("paul");
      await subscribe(paul, "https://fcm.googleapis.com/a");
      await subscribe(await addMember("anne"), "https://fcm.googleapis.com/b");
      await lib.db.insert(lib.schema.progress).values({ memberId: paul, day: 12 });
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendDailyReminder("soir")).toMatchObject({ status: "sent", sent: 1 });
      expect(push.sendNotification.mock.calls[0][0].endpoint).toBe("https://fcm.googleapis.com/b");
    });

    it("n'envoie qu'une fois par moment, mais le matin n'empêche pas le soir", async () => {
      expect((await lib.reminders.sendDailyReminder("matin")).status).toBe("sent");
      expect(await lib.reminders.sendDailyReminder("matin")).toEqual({ status: "skipped", reason: "deja-envoye" });
      expect((await lib.reminders.sendDailyReminder("soir")).status).toBe("sent");
    });

    it("F5.5 : envoie sur chaque appareil d'un même membre", async () => {
      const paul = await addMember("paul");
      await subscribe(paul, "https://fcm.googleapis.com/a");
      await subscribe(paul, "https://web.push.apple.com/b");
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendDailyReminder("matin")).toMatchObject({ sent: 2 });
    });

    it("F5.6 : supprime les abonnements expirés et garde les erreurs passagères", async () => {
      const paul = await addMember("paul");
      await subscribe(paul, "https://fcm.googleapis.com/expire");
      await subscribe(paul, "https://fcm.googleapis.com/panne");
      push.sendNotification.mockImplementation(async (subscription: { endpoint: string }) => {
        throw Object.assign(new Error("push"), { statusCode: subscription.endpoint.endsWith("expire") ? 410 : 500 });
      });
      const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
      expect(await lib.reminders.sendDailyReminder("matin")).toMatchObject({ sent: 0, removed: 1, failed: 1 });
      quiet.mockRestore();
      const left = await lib.db.select().from(lib.schema.pushSubscriptions);
      expect(left.map((row) => row.endpoint)).toEqual(["https://fcm.googleapis.com/panne"]);
    });

    it("garde le jour libre si la configuration est invalide, pour pouvoir relancer", async () => {
      push.setVapidDetails.mockImplementationOnce(() => {
        throw new Error("clés VAPID invalides");
      });
      await expect(lib.reminders.sendDailyReminder("matin")).rejects.toThrow("clés VAPID");
      expect((await lib.reminders.sendDailyReminder("matin")).status).toBe("sent");
    });

    it("annonce la formation du jour à ceux qui ne l'ont pas encore lue, une seule fois", async () => {
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-06";
      const paul = await addMember("paul");
      await subscribe(paul, "https://fcm.googleapis.com/a");
      await subscribe(await addMember("anne"), "https://fcm.googleapis.com/b");
      await lib.data.setFormationDone(paul, 2, true, new Date());
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendFormationReminder()).toMatchObject({ status: "sent", formation: 2, sent: 1 });
      expect(push.sendNotification.mock.calls[0][0].endpoint).toBe("https://fcm.googleapis.com/b");
      expect(JSON.parse(push.sendNotification.mock.calls[0][1])).toMatchObject({
        title: "Formation 2 ouverte",
        url: "/formations/2",
      });
      expect(await lib.reminders.sendFormationReminder()).toEqual({ status: "skipped", reason: "deja-envoye" });
      // Le verrou de la formation 2 ne bloque pas le rappel de lecture du jour 2.
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-09";
      expect((await lib.reminders.sendDailyReminder("matin")).status).toBe("sent");
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19";
    });

    it("relance le soir ceux qui n'ont toujours pas lu, même après l'annonce du matin", async () => {
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-06";
      const paul = await addMember("paul");
      await subscribe(paul, "https://fcm.googleapis.com/a");
      await subscribe(await addMember("anne"), "https://fcm.googleapis.com/b");
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendFormationReminder("annonce")).toMatchObject({ status: "sent", sent: 2 });
      await lib.data.setFormationDone(paul, 2, true, new Date());
      push.sendNotification.mockClear();
      expect(await lib.reminders.sendFormationReminder("relance")).toMatchObject({ status: "sent", formation: 2, sent: 1 });
      expect(push.sendNotification.mock.calls[0][0].endpoint).toBe("https://fcm.googleapis.com/b");
      expect(JSON.parse(push.sendNotification.mock.calls[0][1]).title).toBe("Formation 2 : il est encore temps");
      expect(await lib.reminders.sendFormationReminder("relance")).toEqual({ status: "skipped", reason: "deja-envoye" });
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19";
    });

    it("rattrapage : écrit seulement à ceux qui ont des jours en retard, avec leur nombre", async () => {
      // Jour 12 : Paul a tout lu, Anne a manqué 2 jours, Luc n'a rien coché.
      const paul = await addMember("paul");
      const anne = await addMember("anne");
      const luc = await addMember("luc");
      await subscribe(paul, "https://fcm.googleapis.com/paul");
      await subscribe(anne, "https://fcm.googleapis.com/anne");
      await subscribe(luc, "https://fcm.googleapis.com/luc");
      await lib.db.insert(lib.schema.progress).values(Array.from({ length: 11 }, (_, i) => ({ memberId: paul, day: i + 1 })));
      await lib.db.insert(lib.schema.progress).values([1, 2, 3, 4, 5, 6, 7, 8, 9].map((day) => ({ memberId: anne, day })));
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendCatchUpReminder()).toMatchObject({ status: "sent", day: 12, sent: 2 });
      const sent = Object.fromEntries(push.sendNotification.mock.calls.map((call) => [call[0].endpoint.split("/").pop(), JSON.parse(call[1])]));
      expect(Object.keys(sent).sort()).toEqual(["anne", "luc"]);
      expect(sent.anne).toMatchObject({ body: lib.reminders.catchUpMessage(2), url: "/calendrier" });
      expect(sent.luc.body).toBe(lib.reminders.catchUpMessage(11));
      expect(await lib.reminders.sendCatchUpReminder()).toEqual({ status: "skipped", reason: "deja-envoye" });
    });

    it("manche : le premier jour d'une manche, chacun reçoit son résultat, une seule fois", async () => {
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-17"; // jour 10, début de la manche 2
      const paul = await addMember("paul");
      const anne = await addMember("anne");
      const luc = await addMember("luc");
      const john = await addMember("john");
      await lib.db.update(lib.schema.members).set({ locale: "en" }).where(lib.orm.eq(lib.schema.members.id, john));
      for (const id of [paul, anne, luc, john]) await subscribe(id, `https://fcm.googleapis.com/${id}`);
      const onTime = (memberId: number, days: number[]) =>
        lib.db.insert(lib.schema.progress).values(days.map((day) => ({ memberId, day, checkedAt: new Date(`${lib.program.dateOfDay(day)}T08:00:00+01:00`) })));
      await onTime(paul, [1, 2, 3, 4, 5, 6, 7, 8]);
      await onTime(anne, [1, 2, 3, 4, 5]);
      await onTime(john, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
      push.sendNotification.mockResolvedValue({});

      expect(await lib.reminders.sendRoundReminder()).toMatchObject({ status: "sent", round: 2, sent: 4 });
      const sent = Object.fromEntries(push.sendNotification.mock.calls.map((call) => [Number(call[0].endpoint.split("/").pop()), JSON.parse(call[1])]));
      expect(sent[paul]).toEqual({
        title: "Promotion : ligue Argent !",
        body: "Bravo ! Avec 8 points sur la manche 1, vous montez en Argent. La manche 2 commence : tout le monde repart à 0.",
        url: "/",
      });
      expect(sent[anne].body).toBe("5 points sur la manche 1 : vous restez en Bronze. Tout le monde repart à 0 : 7 lectures dans cette manche pour monter en Argent.");
      expect(sent[luc]).toMatchObject({ title: "Manche 2 : c'est parti", body: "Tout le monde repart à 0 : 7 lectures dans cette manche pour monter en Argent." });
      expect(sent[john].title).toBe("Promotion: Silver league!");
      expect(await lib.reminders.sendRoundReminder()).toEqual({ status: "skipped", reason: "deja-envoye" });
      // Le verrou de la manche ne bloque pas le rappel du matin.
      expect((await lib.reminders.sendDailyReminder("matin")).status).toBe("sent");
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19";
    });

    it("manche : n'envoie rien en dehors du premier jour d'une manche", async () => {
      await subscribe(await addMember("paul"), "https://fcm.googleapis.com/a");
      for (const day of ["2026-11-08", "2026-11-09", "2026-11-16", "2026-11-19", "2026-12-23"]) {
        process.env.PROGRAM_TODAY_OVERRIDE = day;
        expect(await lib.reminders.sendRoundReminder()).toEqual({ status: "skipped", reason: "pas-de-nouvelle-manche" });
      }
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-26"; // jour 19, début de la manche 3
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendRoundReminder()).toMatchObject({ status: "sent", round: 3, sent: 1 });
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19";
    });

    it("anniversaire : un mot le matin à ceux qui fêtent le leur, dans leur langue, une seule fois", async () => {
      const anne = await addMember("anne");
      const john = await addMember("john");
      const paul = await addMember("paul");
      const luc = await addMember("luc");
      await lib.data.setBirthday(anne, "11-19");
      await lib.data.setBirthday(john, "11-19");
      await lib.data.setBirthday(paul, "11-20");
      await lib.db.update(lib.schema.members).set({ locale: "en" }).where(lib.orm.eq(lib.schema.members.id, john));
      for (const id of [anne, john, paul, luc]) await subscribe(id, `https://fcm.googleapis.com/${id}`);
      push.sendNotification.mockResolvedValue({});

      expect(await lib.reminders.sendBirthdayGreetings()).toMatchObject({ status: "sent", day: 12, members: 2, sent: 2 });
      const sent = Object.fromEntries(push.sendNotification.mock.calls.map((call) => [Number(call[0].endpoint.split("/").pop()), JSON.parse(call[1])]));
      expect(Object.keys(sent).map(Number).sort()).toEqual([anne, john].sort());
      expect(sent[anne]).toMatchObject({ title: "Joyeux anniversaire, anne !", url: "/" });
      expect(sent[john].title).toBe("Happy birthday, john!");
      expect(await lib.reminders.sendBirthdayGreetings()).toEqual({ status: "skipped", reason: "deja-envoye" });

      await lib.data.setBirthday(anne, null);
      expect((await lib.data.getBirthdays()).map((row) => row.id).sort()).toEqual([john, paul].sort());
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-12-23";
      expect(await lib.reminders.sendBirthdayGreetings()).toEqual({ status: "skipped", reason: "hors-programme" });
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19";
    });

    it("le matin, annonce la vidéo Parole en Scène du jour quand elle est en ligne", async () => {
      const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
      const { tmpdir } = await import("node:os");
      const path = await import("node:path");
      const dir = mkdtempSync(path.join(tmpdir(), "videos-"));
      writeFileSync(path.join(dir, "jour-13.mp4"), "video");
      process.env.VIDEO_DIR = dir;
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-20"; // jour 13
      await subscribe(await addMember("paul"), "https://fcm.googleapis.com/a");
      push.sendNotification.mockResolvedValue({});
      expect(await lib.reminders.sendDailyReminder("matin")).toMatchObject({ status: "sent", day: 13, sent: 1 });
      expect(JSON.parse(push.sendNotification.mock.calls[0][1])).toMatchObject({ body: "Jour 13 — Jean 2–7 · Parole en Scène : La Samaritaine", url: "/lire/13" });
      delete process.env.VIDEO_DIR;
      rmSync(dir, { recursive: true, force: true });
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19";
    });

    it("n'annonce rien les jours sans nouvelle formation", async () => {
      await subscribe(await addMember("paul"), "https://fcm.googleapis.com/a");
      for (const day of ["2026-11-04", "2026-11-08", "2026-11-19"]) {
        process.env.PROGRAM_TODAY_OVERRIDE = day;
        expect(await lib.reminders.sendFormationReminder()).toEqual({ status: "skipped", reason: "pas-de-formation" });
      }
      expect(push.sendNotification).not.toHaveBeenCalled();
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19";
    });

    it("n'envoie rien hors du programme", async () => {
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-12-23";
      expect(await lib.reminders.sendDailyReminder("matin")).toEqual({ status: "skipped", reason: "hors-programme" });
      process.env.PROGRAM_TODAY_OVERRIDE = "2026-11-19";
    });
  });
});
