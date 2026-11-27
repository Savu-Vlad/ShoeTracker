"use server"

import {redirect} from "next/navigation";
import {verifySession} from "@/lib/auth/session";
import {resetLastSynced, syncStravaActivities} from "@/lib/activities/sync";

// "Re-import all activities" in the account menu: fetches the user's whole Strava history again.
// Useful when activities are missing (e.g. deleted from the database, or a sync failed halfway).
export async function resyncAllActivities() {
    const userId = await verifySession();

    await resetLastSynced(userId);
    await syncStravaActivities(userId);

    redirect("/dashboard");
}
