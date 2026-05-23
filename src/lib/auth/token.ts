import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { getSessionSecret } from "@/lib/env";

export type SessionRole = "USER" | "ADMIN";

export interface SessionPayload extends JWTPayload {
  userId: string;
  role: SessionRole;
  nickname?: string;
}

const SESSION_ALGORITHM = "HS256";
const encoder = new TextEncoder();

function getSessionKey() {
  return encoder.encode(getSessionSecret());
}

export async function signSessionToken(
  payload: Pick<SessionPayload, "userId" | "role" | "nickname">,
  expiresAt: Date,
) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: SESSION_ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getSessionKey());
}

export async function verifySessionToken(token: string | undefined) {
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSessionKey(), {
      algorithms: [SESSION_ALGORITHM],
    });

    if (typeof payload.userId !== "string") {
      return null;
    }

    if (payload.role !== "USER" && payload.role !== "ADMIN") {
      return null;
    }

    if (payload.nickname && typeof payload.nickname !== "string") {
      return null;
    }

    return payload as SessionPayload;
  } catch {
    return null;
  }
}
