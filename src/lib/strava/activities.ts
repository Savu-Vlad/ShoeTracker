import {getValidAccessToken} from "@/lib/strava/token";
import {mapStravaActivity} from "@/lib/strava/mappers";
import type {NewActivityInput} from "@/types/activity";
import type {StravaActivity} from "@/types/strava";

const ACTIVITIES_PER_PAGE = 200;

// Safety limit so a bug can never loop forever: 50 pages = up to 10,000 activities in one sync
const MAX_REQUESTS_ACTIVITIES = 50;

// When syncing only new activities, start 1 hour before the last sync, so a run uploaded
// around that moment isn't missed (activities fetched twice are skipped by saveActivities)
const AFTER_SAFETY_MARGIN_SECONDS = 60 * 60;

// Fetches the user's activities from Strava, page by page, and returns them already converted to this app's format.
// after: only activities that started after this moment (the last sync), or null for the whole history.
export async function fetchStravaActivities(userId: string, after: Date | null): Promise<NewActivityInput[]> {
    const accessToken = await getValidAccessToken(userId);

    const url = new URL("https://www.strava.com/api/v3/athlete/activities");
    url.searchParams.set("per_page", String(ACTIVITIES_PER_PAGE));

    if (after !== null) {
        const afterInSeconds = Math.floor(after.getTime() / 1000) - AFTER_SAFETY_MARGIN_SECONDS;
        url.searchParams.set("after", String(afterInSeconds));
    }

    //https://developers.strava.com/docs/reference/#api-Activities-getLoggedInAthleteActivities
    const headers = new Headers();
    headers.set('Content-Type', 'application/json');
    headers.set('Authorization', `Bearer ${accessToken}`);
    const requestOptions = {
        method: 'GET',
        headers: headers
    };

    // All activities from all pages, already in this app's format
    const allActivities: NewActivityInput[] = [];

    let page = 1;

    // Ask for page 1, 2, 3, ... until Strava returns an empty page
    while (page <= MAX_REQUESTS_ACTIVITIES) {
        // The URL must change every round, otherwise the same page is fetched again
        url.searchParams.set("page", String(page));

        const response = await fetch(url, requestOptions);

        if (!response.ok) {
            throw new Error(`Strava activities request failed (status ${response.status})`);
        }

        const stravaActivities: StravaActivity[] = await response.json();

        // Empty page: there are no more activities
        if (stravaActivities.length === 0) {
            return allActivities;
        }

        // Convert this page to the app's format and add it to the full list
        const mappedActivities = stravaActivities.map(mapStravaActivity);
        for (const activity of mappedActivities) {
            allActivities.push(activity);
        }

        page += 1;
    }

    // Reaching this line means the safety limit was hit before an empty page.
    // Throwing (instead of returning what we have) stops the sync before lastSyncedAt is updated,
    // so the activities that weren't fetched aren't silently skipped forever.
    throw new Error(`Too many activities to sync at once (more than ${MAX_REQUESTS_ACTIVITIES} pages)`);
}