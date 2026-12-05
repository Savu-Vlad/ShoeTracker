import {fetchStravaActivities} from "@/lib/strava/activities";
import {saveActivities} from "@/lib/activities/service";
import {prisma} from "@/lib/prisma";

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
