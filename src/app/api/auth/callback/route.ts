import { NextResponse, NextRequest } from "next/server";
import {handleOAuthCallback, OAUTH_STATE_COOKIE, STRAVA_SCOPES} from "@/lib/strava/oauth";
import { createSession } from "@/lib/auth/session";

// Redirect that also clears the single-use OAuth state cookie
function redirectTo(path: string, request: NextRequest) {
  const response = NextResponse.redirect(new URL(path, request.url));
  response.cookies.delete(OAUTH_STATE_COOKIE);
  return response;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const error = params.get("error");

  // CSRF check: the state Strava sends back must match the cookie set when the login started
  const state = params.get("state");
  const cookieState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;

  if (state === null) {
    return redirectTo("/login?error=invalid_state", request);
  }

  if (cookieState === undefined) {
    return redirectTo("/login?error=invalid_state", request);
  }

  if (state !== cookieState) {
    return redirectTo("/login?error=invalid_state", request);
  }

  if (error || !code) {
    return redirectTo("/login?error=access_denied", request);
  }

  // Users can deselect scopes on Strava's consent screen, so require all of them
  const scope = params.get("scope");

  if (scope === null) {
    return redirectTo("/login?error=missing_scope", request);
  }

  const userApprovedScopes = scope.split(",");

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

