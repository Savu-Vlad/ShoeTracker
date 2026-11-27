/**
 * Strava Mappers
 *
 * Convert Strava API data into this app's own types.
 * The only place that knows Strava's field names (snake_case); the rest of the app uses its own types.
 */

import type {StravaActivity} from "@/types/strava";
import type {NewActivityInput} from "@/types/activity";

// One Strava activity -> the shape saveActivities expects
export function mapStravaActivity(activity: StravaActivity): NewActivityInput {
    return {
        stravaActivityId: activity.id.toString(),
        name: activity.name,
        sportType: activity.sport_type,
        distanceMeters: activity.distance,
        // Strava sends the date as ISO text in UTC, e.g. "2026-11-20T07:30:00Z"
        startDate: new Date(activity.start_date),
    };
}
