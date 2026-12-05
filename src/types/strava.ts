/**
 * Strava API Response Types
 */

export interface StravaAthlete {
  id: number;
  firstname: string;
  lastname: string;
  username?: string;
  profile: string;
}

export interface StravaTokenResponse {
  token_type: string;
  access_token: string;
  refresh_token: string;
  expires_at: number;
  expires_in: number;
  scope?: string;
  athlete?: StravaAthlete;
}

// Activity from GET /athlete/activities (only the fields used)
export interface StravaActivity {
  id: number;
  name: string;
  sport_type: string;
  distance: number;
  start_date: string;
}
