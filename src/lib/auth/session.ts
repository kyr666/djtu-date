import "server-only";

import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/lib/site";
import {
  signSessionToken,
  type SessionPayload,
  type SessionRole,
  verifySessionToken,
} from "@/lib/auth/token";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface SessionInput {
  userId: string;
  role: SessionRole;
  nickname?: string;
}

function getSessionExpiresAt(from = new Date()) {
  return new Date(from.getTime() + SESSION_TTL_MS);
}

export function getSessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax" as const,
    path: "/",
  };
}

export async function createSession(input: SessionInput) {
  const expiresAt = getSessionExpiresAt();
  const token = await signSessionToken(input, expiresAt);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions(expiresAt));

  return { token, expiresAt };
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  return verifySessionToken(token);
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
