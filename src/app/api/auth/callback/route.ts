import { NextResponse, NextRequest } from "next/server";
import {handleOAuthCallback, OAUTH_STATE_COOKIE, STRAVA_SCOPES} from "@/lib/strava/oauth";
import { createSession } from "@/lib/auth/session";

// Builds a redirect to `path` and deletes the state cookie on it.
// The state cookie is single-use, so every response from this route must remove it,
// whatever the outcome (success or error).
function redirectTo(path: string, request: NextRequest) {
  const response = NextResponse.redirect(new URL(path, request.url));
  response.cookies.delete(OAUTH_STATE_COOKIE);
  return response;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const error = params.get("error");

  // Check the OAuth state FIRST: if this login wasn't started from this browser,
  // nothing else in the request can be trusted.
  // `state` is what Strava sent back in the URL (null if missing),
  // `cookieState` is what /api/auth/strava saved in the cookie (undefined if missing).
  const state = params.get("state");
  const cookieState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;

  if (state === null) {
    return redirectTo("/login?error=invalid_state", request);
  }

  if (cookieState === undefined) {
    // No cookie: the login was started from another browser, or the 10 minutes expired
    return redirectTo("/login?error=invalid_state", request);
  }

  if (state !== cookieState) {
    return redirectTo("/login?error=invalid_state", request);
  }

  if (error || !code) {
    return redirectTo("/login?error=access_denied", request);
  }

  // Check the granted scopes: users can untick permissions on Strava's consent screen,
  // and Strava then sends back only what was granted, e.g. "read,profile:read_all"
  const scope = params.get("scope");

  if (scope === null) {
    return redirectTo("/login?error=missing_scope", request);
  }

  // "read,profile:read_all" -> ["read", "profile:read_all"]
  const userApprovedScopes = scope.split(",");

  // Every scope we asked for (STRAVA_SCOPES) must be in the user's list
  for (const requiredScope of STRAVA_SCOPES) {
    if (!userApprovedScopes.includes(requiredScope)) {
      return redirectTo("/login?error=missing_scope", request);
    }
  }

  try {
    const user = await handleOAuthCallback(code);

    await createSession(user.id);

    return redirectTo("/dashboard", request);
  } catch (err) {
    console.error("Strava OAuth callback error:", err);
    return redirectTo("/login?error=token_exchange_failed", request);
  }
}

