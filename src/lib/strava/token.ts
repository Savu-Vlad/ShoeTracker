/**
 * Strava Token Refresh Service
 *
 * Strava access tokens expire after 6 hours.
 * This service ensures any API call made on behalf of a user has a valid, unexpired access token:
 * - If the stored token is valid for at least 5 more minutes, it is returned as is.
 * - Otherwise it is refreshed via Strava's token endpoint, the new tokens are saved
 *   to the database, and the new access token is returned.
 */

import { prisma } from "@/lib/prisma";
import type { StravaTokenResponse } from "@/types/strava";

// Refresh 5 minutes before the real expiry, so a token can't expire in the middle of a sync
const EXPIRY_BUFFER_SECONDS = 5 * 60;

export async function getValidAccessToken(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: {
      id: userId
    },
  })

  if (user === null) {
    throw new Error("No user found");
  }

  const nowInSeconds = Date.now() / 1000;

  // Still valid for at least 5 more minutes: no refresh needed
  if (nowInSeconds < user.expiresAt - EXPIRY_BUFFER_SECONDS) {
    return user.accessToken;  // expiresAt is in seconds, Date.now() is in milliseconds

  }

  const response = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: process.env.NEXT_PUBLIC_STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: user.refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to refresh Strava token (status ${response.status})`);
  }

  const newTokens: StravaTokenResponse = await response.json();

  await prisma.user.update({
    where: {
      id: userId
    },
    data: {
      accessToken: newTokens.access_token,
      refreshToken: newTokens.refresh_token,
      expiresAt: newTokens.expires_at,
    },
  });

  return newTokens.access_token;
}
