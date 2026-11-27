import { NextResponse } from "next/server";
import { OAUTH_STATE_COOKIE, STRAVA_SCOPES } from "@/lib/strava/oauth";


export async function GET() {
  const stravaAuthUrl = new URL("https://www.strava.com/oauth/authorize");
  const clientId = process.env.NEXT_PUBLIC_STRAVA_CLIENT_ID;

  if (clientId === undefined) {
    throw new Error("NEXT_PUBLIC_STRAVA_CLIENT_ID is missing!");
  }

  const APP_URL = process.env.APP_URL;

  if (APP_URL === undefined) {
    throw new Error("APP_URL is missing!");
  }

  stravaAuthUrl.searchParams.set("client_id", clientId);
  stravaAuthUrl.searchParams.set("redirect_uri", APP_URL + "/api/auth/callback");
  stravaAuthUrl.searchParams.set("response_type", "code");
  // Strava expects the scopes as one comma-separated string: "read,profile:read_all,activity:read_all"
  stravaAuthUrl.searchParams.set("scope", STRAVA_SCOPES.join(","));

  const state = crypto.randomUUID();

  stravaAuthUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(stravaAuthUrl.toString());

  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 10,
    path: "/",
  });

  return response;
}
