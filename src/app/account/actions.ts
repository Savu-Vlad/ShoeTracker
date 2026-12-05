"use server"

import {redirect} from "next/navigation";
import {verifySession} from "@/lib/auth/session";
import {resetLastSynced, syncStravaActivities} from "@/lib/activities/sync";

// Re-fetches the full Strava history to restore missing activities
export async function resyncAllActivities() {
    const userId = await verifySession();

    await resetLastSynced(userId);
    await syncStravaActivities(userId);

    redirect("/dashboard");
}
