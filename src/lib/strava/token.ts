/**
 * Returns a valid Strava access token (they expire after 6 hours), refreshing and saving it when needed.
 */

import { prisma } from "@/lib/prisma";
import type { StravaTokenResponse } from "@/types/strava";

// Refresh 5 minutes early so a token can't expire mid-sync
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

  // expiresAt is in seconds, Date.now() is in milliseconds
  const nowInSeconds = Date.now() / 1000;

  if (nowInSeconds < user.expiresAt - EXPIRY_BUFFER_SECONDS) {
    return user.accessToken;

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
