/**
 * Shoe milestones (300, 500 and 700 km, stored in meters) and the check that runs after a sync:
 * finds the shoes that crossed one and saves a notification for each.
 */

import {getShoes} from "@/lib/shoes/service";
import {canReceiveEmail, getEmailSettings} from "@/lib/email/service";
import {prisma} from "@/lib/prisma";
import type {EmailStatus} from "@/generated/prisma/enums";
import type {ShoeListItem} from "@/types/shoe";
import type {NewNotificationInput} from "@/types/notification";

const MILESTONE_METERS: number[] = [300_000, 500_000, 700_000];

function getMilestone(meters: number): number | null {
    let candidate = -1;

    for (let i  = 0; i < MILESTONE_METERS.length; i++) {
        if (meters >= MILESTONE_METERS[i]) {
            candidate = MILESTONE_METERS[i];
        }
    }


    if (candidate === -1) {
        return null;
    }

    return candidate;
}

// Returns how many new notifications were saved
export default async function createMilestoneNotifications(userId: string): Promise<number> {
    const shoes: ShoeListItem[] = await getShoes(userId);
    const newNotifications: NewNotificationInput[] = [];

    for (const shoe of shoes) {
        if (shoe.isRetired) {
            continue;
        }

        const reachedMilestone = getMilestone(shoe.totalDistanceMeters);
        if (reachedMilestone === null) {
            continue;
        }

        // Already past this milestone when the shoe was added
        if (shoe.startingDistanceMeters >= reachedMilestone) {
            continue;
        }

        newNotifications.push({
            shoeId: shoe.id,
            milestoneMeters: reachedMilestone,
        });
    }

    const settings = await getEmailSettings(userId);

    // SKIPPED: the user isn't subscribed, so these are never emailed, even if they subscribe later
    let emailStatus: EmailStatus = "SKIPPED";
    if (canReceiveEmail(settings)) {
        emailStatus = "PENDING";
    }

    const result = await prisma.notification.createMany({
        data: newNotifications.map((notification) => {
            return {
                shoeId: notification.shoeId,
                milestoneMeters: notification.milestoneMeters,
                userId: userId,
                emailStatus: emailStatus,
            };
        }),
        // Milestones already saved for a shoe (same shoeId + milestoneMeters) are skipped
        skipDuplicates: true,
    });

    return result.count;
}
