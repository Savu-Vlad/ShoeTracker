import type {NewActivityInput} from "@/types/activity";
import {prisma} from "@/lib/prisma";

// Strava sport types that count towards shoe km
const SHOE_SPORT_TYPES = ["Run", "TrailRun", "VirtualRun", "Walk", "Hike"];

// Returns how many activities were actually added (duplicates are not counted)
export async function saveActivities(userId: string, activities: NewActivityInput[]): Promise<number> {
    // Nothing to save: skip both database queries
    if (activities.length === 0) {
        return 0;
    }

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            defaultShoeId: true,
        }
    });

    if (user === null) {
        throw new Error("User not found");
    }

    const result = await prisma.activity.createMany({
        data: activities.map((activity) => {
            // Only activities done on foot get the default shoe
            let shoeId: string | null = null;
            if (SHOE_SPORT_TYPES.includes(activity.sportType)) {
                shoeId = user.defaultShoeId;
            }

            return {
                stravaActivityId: activity.stravaActivityId,
                name: activity.name,
                sportType: activity.sportType,
                distanceMeters: activity.distanceMeters,
                startDate: activity.startDate,
                userId: userId,
                shoeId: shoeId,
            };
        }),
        // One query for the whole list; activities already in the database are skipped
        skipDuplicates: true,
    });

    return result.count;
}
