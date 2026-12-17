import { boolean, date, integer, jsonb, pgTable, primaryKey, serial, smallint, text, timestamp } from "drizzle-orm/pg-core";

export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  pseudo: text("pseudo").notNull().unique(),
  displayName: text("display_name").notNull(),
  pinHash: text("pin_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  /** Première fois que le membre a utilisé l'app installée, sur n'importe quel appareil. */
  installedAt: timestamp("installed_at", { withTimezone: true }),
  /** Nom du membre dans le groupe WhatsApp, noté par l'organisateur. Jamais montré aux membres. */
  whatsappName: text("whatsapp_name"),
  /** « fr » ou « en » : langue de l'écran et des notifications. Vide : français. */
  locale: text("locale"),
  /** Jour et mois de naissance, « MM-JJ », sans l'année. Facultatif ; vu seulement par le membre et l'organisateur. */
  birthday: text("birthday"),
});

export const readings = pgTable("readings", {
  day: smallint("day").primaryKey(),
  date: date("date", { mode: "string" }).notNull(),
  passage: text("passage").notNull(),
  chapters: smallint("chapters").notNull(),
});

export const progress = pgTable(
  "progress",
  {
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    day: smallint("day")
      .notNull()
      .references(() => readings.day),
    checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
    /**
     * Dernier pointage, même si le jour avait déjà été coché puis décoché : il fixe l'ordre d'arrivée du jour.
     * `checkedAt`, lui, garde la première date, qui décide de la manche où compte le point.
     */
    lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.memberId, table.day] })],
);

/**
 * Un jour décoché garde ici sa date de pointage : recoché, il la retrouve. Sans cela, décocher puis recocher
 * un ancien jour déplacerait son point dans la manche en cours et ferait perdre une ligue après coup.
 */
export const uncheckedProgress = pgTable(
  "unchecked_progress",
  {
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    day: smallint("day")
      .notNull()
      .references(() => readings.day),
    checkedAt: timestamp("checked_at", { withTimezone: true }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.memberId, table.day] })],
);

/** Un verset surligné, mis en favori ou annoté par un membre. La ligne disparaît quand il n'a plus ni couleur, ni favori, ni note. */
export const verseMarks = pgTable(
  "verse_marks",
  {
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    book: text("book").notNull(),
    chapter: smallint("chapter").notNull(),
    verse: smallint("verse").notNull(),
    color: text("color"),
    favorite: boolean("favorite").notNull().default(false),
    note: text("note"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.memberId, table.book, table.chapter, table.verse] })],
);

/** Une ligne par formation que le membre déclare avoir lue, questions comprises. */
export const formationProgress = pgTable(
  "formation_progress",
  {
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    formation: smallint("formation").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.memberId, table.formation] })],
);

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: serial("id").primaryKey(),
  memberId: integer("member_id")
    .notNull()
    .references(() => members.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const loginAttempts = pgTable("login_attempts", {
  pseudo: text("pseudo").primaryKey(),
  failedCount: integer("failed_count").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});

/** Petits messages écrits par l'organisateur, affichés en popup pendant le défilement. */
export const encouragements = pgTable("encouragements", {
  id: serial("id").primaryKey(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Un envoi par jour et par moment (matin, soir) au plus, même si le minuteur se déclenche deux fois. */
export const reminderRuns = pgTable(
  "reminder_runs",
  {
    day: smallint("day")
      .notNull()
      .references(() => readings.day),
    moment: text("moment").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.day, table.moment] })],
);

/**
 * Qui a répondu à quel sondage : de quoi ne proposer chaque sondage qu'une fois.
 * Volontairement sans date, et sans aucun lien avec les réponses (table survey_responses).
 */
export const surveyParticipants = pgTable(
  "survey_participants",
  {
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    survey: text("survey").notNull(),
  },
  (table) => [primaryKey({ columns: [table.survey, table.memberId] })],
);

/**
 * Les réponses anonymes : ni membre, ni date, et un identifiant tiré au hasard plutôt qu'un numéro qui suivrait l'ordre d'arrivée.
 */
export const surveyResponses = pgTable("survey_responses", {
  id: text("id").primaryKey(),
  survey: text("survey").notNull(),
  answers: jsonb("answers").notNull(),
});

/**
 * La rencontre de clôture « Viens ! » : une seule ligne (id 1). L'organisateur y lance ou arrête les inscriptions
 * et y règle la date, l'heure, le lieu et le texte de l'invitation.
 * statut : « attente » (rien n'est montré aux lecteurs), « ouvert », « ferme ».
 * flyerShared : le flyer n'est visible des lecteurs que si l'organisateur l'a permis.
 */
export const meetingSettings = pgTable("meeting_settings", {
  id: smallint("id").primaryKey(),
  status: text("status").notNull().default("attente"),
  date: date("date", { mode: "string" }).notNull(),
  time: text("time").notNull(),
  place: text("place").notNull(),
  placeDetails: text("place_details"),
  invitationFr: text("invitation_fr").notNull(),
  invitationEn: text("invitation_en").notNull(),
  flyerShared: boolean("flyer_shared").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * La réponse d'un lecteur à l'invitation. statut : « inscrit », « absent » (« Je ne pourrai pas venir »), « annule ».
 * aide : rôles choisis (accueil, louange, repas, installation). presentAt : pointage à l'arrivée, le jour J.
 */
export const meetingRegistrations = pgTable("meeting_registrations", {
  memberId: integer("member_id")
    .primaryKey()
    .references(() => members.id, { onDelete: "cascade" }),
  status: text("status").notNull(),
  fullName: text("full_name"),
  phone: text("phone"),
  team: text("team"),
  highlight: text("highlight"),
  testimony: boolean("testimony"),
  testimonyText: text("testimony_text"),
  prayer: text("prayer"),
  help: jsonb("help").$type<string[]>(),
  presentAt: timestamp("present_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
