import {getValidAccessToken} from "@/lib/strava/token";
import {mapStravaActivity} from "@/lib/strava/mappers";
import type {NewActivityInput} from "@/types/activity";
import type {StravaActivity} from "@/types/strava";

const ACTIVITIES_PER_PAGE = 200;

// Upper bound on pages per sync (50 x 200 = 10,000 activities)
const MAX_REQUESTS_ACTIVITIES = 50;

// Overlap with the previous sync so nothing uploaded around that time is missed (duplicates are skipped on save)
const AFTER_SAFETY_MARGIN_SECONDS = 60 * 60;

// Fetches the user's activities page by page (only those after `after`, if given), mapped to NewActivityInput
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

    const allActivities: NewActivityInput[] = [];

    let page = 1;

    // Fetch pages until Strava returns an empty one
    while (page <= MAX_REQUESTS_ACTIVITIES) {
        url.searchParams.set("page", String(page));

        const response = await fetch(url, requestOptions);

        if (!response.ok) {
            throw new Error(`Strava activities request failed (status ${response.status})`);
        }

        const stravaActivities: StravaActivity[] = await response.json();

        if (stravaActivities.length === 0) {
            return allActivities;
        }

        const mappedActivities = stravaActivities.map(mapStravaActivity);
        for (const activity of mappedActivities) {
            allActivities.push(activity);
        }

        page += 1;
    }

    // Page limit reached: fail instead of returning a partial result, so lastSyncedAt isn't advanced
    throw new Error(`Too many activities to sync at once (more than ${MAX_REQUESTS_ACTIVITIES} pages)`);
}