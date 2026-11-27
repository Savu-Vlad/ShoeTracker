"use server"

import {verifySession} from "@/lib/auth/session";
import {redirect} from "next/navigation";
import {syncStravaActivities} from "@/lib/activities/sync";

export async function syncActivitiesAction() {
    const userId = await verifySession();
    await syncStravaActivities(userId);
    redirect("/dashboard");
}