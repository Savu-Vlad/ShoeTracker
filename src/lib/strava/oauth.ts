/**
 * Strava OAuth Service
 *
 * Responsible for exchanging authorization codes for tokens and persisting
 * the Strava athlete & credentials in the PostgreSQL database.
 * Does NOT deal with cookies or browser sessions directly.
 * Also exports the OAuth state cookie name and the Strava scopes,
 * shared by the start (/api/auth/strava) and callback (/api/auth/callback) routes.
 */

import {prisma} from "@/lib/prisma";
import type {StravaTokenResponse} from "@/types/strava";
import type {User} from "@/generated/prisma/client";

export const OAUTH_STATE_COOKIE = "strava_oauth_state";

// Permissions we ask Strava for. The callback checks that the user granted all of them.
// - read: basic public profile
// - profile:read_all: full profile, including the list of shoes
// - activity:read_all: all activities (also private ones), needed to count km
export const STRAVA_SCOPES = ["read", "profile:read_all", "activity:read_all"];

export async function exchangeCodeForTokens(code: string): Promise<StravaTokenResponse> {
    const response = await fetch("https://www.strava.com/oauth/token", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            client_id: process.env.NEXT_PUBLIC_STRAVA_CLIENT_ID,
            client_secret: process.env.STRAVA_CLIENT_SECRET,
            code,
            grant_type: "authorization_code",
        }),
    });

    if (!response.ok) {
        throw new Error("Failed to exchange code for tokens");
    }

    return response.json();
}

export async function upsertStravaUser(tokenData: StravaTokenResponse) {
    if (!tokenData.athlete?.id) {
        throw new Error("Strava token response did not include athlete information");
    }

    const stravaId = tokenData.athlete.id.toString();

    return await prisma.user.upsert({
        where: {
            stravaAthleteId: stravaId,
        },
        update: {
            accessToken: tokenData.access_token,
            refreshToken: tokenData.refresh_token,
            expiresAt: tokenData.expires_at,
            firstname: tokenData.athlete.firstname,
            lastname: tokenData.athlete.lastname,
            profilePicture: tokenData.athlete.profile,
        },
        create: {
            stravaAthleteId: stravaId,
            accessToken: tokenData.access_token,
            refreshToken: tokenData.refresh_token,
            expiresAt: tokenData.expires_at,
            firstname: tokenData.athlete.firstname,
            lastname: tokenData.athlete.lastname,
            profilePicture: tokenData.athlete.profile,
        },
    });
}

export async function handleOAuthCallback(code: string): Promise<User> {
    const stravaTokenResponse = await exchangeCodeForTokens(code);
    return await upsertStravaUser(stravaTokenResponse);
}