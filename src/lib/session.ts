import { eq } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { members } from "./db/schema";

const SESSION_COOKIE = "ep_session";
const ADMIN_COOKIE = "ep_admin";
const SESSION_MAX_AGE = 60 * 60 * 24 * 180;
const ADMIN_MAX_AGE = 60 * 60 * 12;

function secretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET manquant ou trop court (32 caractères minimum).");
  return new TextEncoder().encode(secret);
}

async function signToken(memberId: number, audience: string, maxAge: number): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(memberId))
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(`${maxAge}s`)
    .sign(secretKey());
}

async function verifyToken(token: string | undefined, audience: string): Promise<number | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { audience, algorithms: ["HS256"] });
    const id = Number(payload.sub);
    return Number.isInteger(id) ? id : null;
  } catch {
    return null;
  }
}

async function setCookie(name: string, value: string, maxAge: number): Promise<void> {
  const store = await cookies();
  store.set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function startSession(memberId: number): Promise<void> {
  await setCookie(SESSION_COOKIE, await signToken(memberId, "session", SESSION_MAX_AGE), SESSION_MAX_AGE);
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(ADMIN_COOKIE);
}

/** Vérifie aussi que le membre existe toujours en base : un jeton signé seul ne suffit pas. */
export const getCurrentMember = cache(async () => {
  const store = await cookies();
  const id = await verifyToken(store.get(SESSION_COOKIE)?.value, "session");
  if (id === null) return null;
  const [member] = await db
    .select({
      id: members.id,
      pseudo: members.pseudo,
      displayName: members.displayName,
      installedAt: members.installedAt,
      locale: members.locale,
      birthday: members.birthday,
    })
    .from(members)
    .where(eq(members.id, id));
  return member ?? null;
});

export async function requireMember() {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");
  return member;
}

export function isAdminPseudo(pseudo: string): boolean {
  const admin = process.env.ADMIN_PSEUDO;
  return Boolean(admin) && admin!.toLowerCase() === pseudo;
}

export async function startAdminSession(memberId: number): Promise<void> {
  await setCookie(ADMIN_COOKIE, await signToken(memberId, "admin", ADMIN_MAX_AGE), ADMIN_MAX_AGE);
}

/** L'accès admin exige le compte organisateur ET la phrase secrète déjà validée. */
export async function hasAdminAccess(memberId: number): Promise<boolean> {
  const store = await cookies();
  return (await verifyToken(store.get(ADMIN_COOKIE)?.value, "admin")) === memberId;
}
