import {fetchStravaActivities} from "@/lib/strava/activities";
import {saveActivities} from "@/lib/activities/service";
import {prisma} from "@/lib/prisma";
import createMilestoneNotifications from "@/lib/notifications/milestones";

// Returns how many new activities were saved
export async function syncStravaActivities(userId: string): Promise<number> {

    const syncStartedAt = new Date();

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            lastSyncedAt: true,
        },
    })

    if (user === null) {
        throw new Error("user not found");
    }

    const activities = await fetchStravaActivities(userId, user.lastSyncedAt);
    const savedCount = await saveActivities(userId, activities);

    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            lastSyncedAt: syncStartedAt,
        },
    });

    // The activities are already saved, so a failure here must not fail the sync.
    // The next sync checks every shoe again.
    try {
        await createMilestoneNotifications(userId);
    } catch (err) {
        console.error("Milestone notifications error:", err);
    }

    return savedCount;
}

// Clears lastSyncedAt so the next sync fetches the full history
export async function resetLastSynced(userId: string): Promise<void> {
    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            lastSyncedAt: null,
        },
    });
}
