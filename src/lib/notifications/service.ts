import type {NotificationListItem} from "@/types/notification";
import {prisma} from "@/lib/prisma";

// How many notifications the bell panel shows
const MAX_NOTIFICATIONS = 20;

// Returns the user's latest notifications, newest first
export async function getNotifications(userId: string): Promise<NotificationListItem[]> {
    const notifications = await prisma.notification.findMany({
        where: {
            userId: userId,
        },
        select: {
            id: true,
            milestoneMeters: true,
            readAt: true,
            createdAt: true,
            shoe: {
                select: {
                    name: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
        take: MAX_NOTIFICATIONS,
    });

    return notifications.map((notification) => {
        return {
            id: notification.id,
            shoeName: notification.shoe.name,
            milestoneMeters: notification.milestoneMeters,
            readAt: notification.readAt,
            createdAt: notification.createdAt,
        };
    });
}

// Marks all of the user's unread notifications as read
export async function markNotificationsAsRead(userId: string): Promise<void> {
    await prisma.notification.updateMany({
        where: {
            userId: userId,
            readAt: null,
        },
        data: {
            readAt: new Date(),
        },
    });
}
