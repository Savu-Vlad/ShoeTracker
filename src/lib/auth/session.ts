/**
 * Session Service
 *
 * Responsible ONLY for user login sessions and HTTP cookie management.
 * Does NOT interact with the Strava API.
 *
 * The session is a JWT signed with SESSION_SECRET, stored in an httpOnly cookie for 7 days.
 * - `createSession(userId)`: signs a JWT with the user's id and saves it in the cookie (after login)
 * - `getSession()`: reads and verifies the cookie; returns the payload, or null if missing/invalid/expired
 * - `verifySession()`: returns the logged-in user's id, or redirects to /login
 * - `destroySession()`: deletes the cookie (logout)
 */

import { cookies } from "next/headers";
import type { SessionPayload } from "@/types/auth";
import { SignJWT, jwtVerify } from "jose";
import {redirect} from "next/navigation";

const secretKey = process.env.SESSION_SECRET;

if (!secretKey) {
  throw new Error("Session Secret is missing!");
}

const encodedKey = new TextEncoder().encode(secretKey);
const COOKIE_NAME = "shoe_tracker_session";

export async function createSession(userId: string): Promise<void> {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();

  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify<SessionPayload>(token, encodedKey);
    return payload;
  } catch {
    return null;
  }
}

// Returns the logged-in user's id, or redirects to /login.
// Use it in Server Actions, Server Components and route handlers that need a logged-in user.
export async function verifySession(): Promise<string> {
  const session = await getSession();

  if (session === null) {
    redirect("/login");
  }

  return session.userId;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
