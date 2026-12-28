/**
 * Emails the user's pending milestone notifications through the Spring service
 * and saves the result of each one. Runs after every sync, so it also retries earlier failures.
 */

import {sendMilestoneEmail} from "@/lib/email/client";
import {canReceiveEmail, getEmailSettings} from "@/lib/email/service";
import {getMilestoneMessage} from "@/lib/notifications/messages";
import {prisma} from "@/lib/prisma";
import {getShoes} from "@/lib/shoes/service";
import type {EmailStatus} from "@/generated/prisma/enums";

const MAX_EMAIL_ATTEMPTS = 5;

export async function sendPendingEmails(userId: string): Promise<void> {
    const notifications = await prisma.notification.findMany({
        where: {
            userId: userId,
            emailStatus: "PENDING",
        },
        select: {
            id: true,
            milestoneMeters: true,
            emailAttempts: true,
            shoe: {
                select: {
                    id: true,
                    name: true,
                    brand: true,
                },
            },
        },
        orderBy: {
            createdAt: "asc",
        },
    });

    if (notifications.length === 0) {
        return;
    }

    const settings = await getEmailSettings(userId);

    // The user unsubscribed or changed the address after the milestone was reached.
    // canReceiveEmail also checks for null, but TypeScript needs to see the check here.
    if (settings.emailAddress === null || !canReceiveEmail(settings)) {
        await prisma.notification.updateMany({
            where: {
                userId: userId,
                emailStatus: "PENDING",
            },
            data: {
                emailStatus: "SKIPPED",
            },
        });
        return;
    }

    const shoes = await getShoes(userId);
    const totalMetersByShoeId = new Map<string, number>();
    for (const shoe of shoes) {
        totalMetersByShoeId.set(shoe.id, shoe.totalDistanceMeters);
    }

    for (const notification of notifications) {
        const totalDistanceMeters = totalMetersByShoeId.get(notification.shoe.id);

        // The shoe was deleted in the meantime
        if (totalDistanceMeters === undefined) {
            continue;
        }

        const result = await sendMilestoneEmail({
            notificationId: notification.id,
            email: settings.emailAddress,
            shoeName: notification.shoe.name,
            shoeBrand: notification.shoe.brand,
            totalDistanceMeters: totalDistanceMeters,
            message: getMilestoneMessage(notification.milestoneMeters),
        });

        const attempts = notification.emailAttempts + 1;

        let emailStatus: EmailStatus = "PENDING";
        if (result === "sent") {
            emailStatus = "SENT";
        } else if (result === "rejected" || attempts >= MAX_EMAIL_ATTEMPTS) {
            emailStatus = "FAILED";
        }

        // updateMany doesn't throw if the notification was deleted while the email was being sent
        await prisma.notification.updateMany({
            where: {
                id: notification.id,
                userId: userId,
            },
            data: {
                emailStatus: emailStatus,
                emailAttempts: attempts,
            },
        });
    }
}
