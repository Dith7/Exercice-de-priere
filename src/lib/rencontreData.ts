import { and, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { meetingRegistrations, meetingSettings, members } from "./db/schema";
import { DEFAULT_MEETING, type MeetingSettings, type MeetingStatus, type Registration, type RegistrationStatus } from "./rencontre";

export async function getMeetingSettings(): Promise<MeetingSettings> {
  const [row] = await db.select().from(meetingSettings).where(eq(meetingSettings.id, 1));
  if (!row) return DEFAULT_MEETING;
  return {
    status: row.status as MeetingStatus,
    date: row.date,
    time: row.time,
    place: row.place,
    placeDetails: row.placeDetails,
    invitationFr: row.invitationFr,
    invitationEn: row.invitationEn,
    flyerShared: row.flyerShared,
  };
}

export async function saveMeetingSettings(patch: Partial<MeetingSettings>): Promise<void> {
  const next = { ...(await getMeetingSettings()), ...patch, updatedAt: new Date() };
  await db
    .insert(meetingSettings)
    .values({ id: 1, ...next })
    .onConflictDoUpdate({ target: meetingSettings.id, set: next });
}

export type MemberRegistration = {
  status: RegistrationStatus;
  fullName: string | null;
  phone: string | null;
  team: string | null;
  highlight: string | null;
  testimony: boolean | null;
  testimonyText: string | null;
  prayer: string | null;
  help: string[];
};

export async function getRegistration(memberId: number): Promise<MemberRegistration | null> {
  const [row] = await db.select().from(meetingRegistrations).where(eq(meetingRegistrations.memberId, memberId));
  if (!row) return null;
  return { ...row, status: row.status as RegistrationStatus, help: row.help ?? [] };
}

/** Inscrit ou met à jour l'inscription. Le pointage du jour J, s'il existe, est conservé. */
export async function saveRegistration(memberId: number, data: Registration): Promise<void> {
  const values = { status: "inscrit" as const, ...data, updatedAt: new Date() };
  await db
    .insert(meetingRegistrations)
    .values({ memberId, ...values })
    .onConflictDoUpdate({ target: meetingRegistrations.memberId, set: values });
}

/** « Je ne pourrai pas venir » ou annulation : la fenêtre d'invitation ne revient plus. Les réponses sont effacées. */
export async function setRegistrationStatus(memberId: number, status: "absent" | "annule"): Promise<void> {
  const values = { status, fullName: null, phone: null, team: null, highlight: null, testimony: null, testimonyText: null, prayer: null, help: null, presentAt: null, updatedAt: new Date() };
  await db
    .insert(meetingRegistrations)
    .values({ memberId, ...values })
    .onConflictDoUpdate({ target: meetingRegistrations.memberId, set: values });
}

export type RegistrationRow = MemberRegistration & { memberId: number; pseudo: string; createdAt: Date; presentAt: Date | null };

export async function listRegistrations(): Promise<RegistrationRow[]> {
  const rows = await db
    .select({ registration: meetingRegistrations, pseudo: members.displayName })
    .from(meetingRegistrations)
    .innerJoin(members, eq(members.id, meetingRegistrations.memberId))
    .orderBy(desc(meetingRegistrations.createdAt));
  return rows.map(({ registration, pseudo }) => ({ ...registration, pseudo, status: registration.status as RegistrationStatus, help: registration.help ?? [] }));
}

/** Pointage à l'arrivée. Seul un inscrit peut être pointé. */
export async function setPresent(memberId: number, present: boolean): Promise<boolean> {
  const updated = await db
    .update(meetingRegistrations)
    .set({ presentAt: present ? new Date() : null })
    .where(and(eq(meetingRegistrations.memberId, memberId), eq(meetingRegistrations.status, "inscrit")))
    .returning({ memberId: meetingRegistrations.memberId });
  return updated.length > 0;
}

export async function registeredMemberIds(): Promise<number[]> {
  const rows = await db.select({ id: meetingRegistrations.memberId }).from(meetingRegistrations).where(eq(meetingRegistrations.status, "inscrit"));
  return rows.map((row) => row.id);
}
