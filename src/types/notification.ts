/**
 * Notification Types
 */

// A milestone a shoe has just reached, ready to be saved (userId comes from the caller)
export interface NewNotificationInput {
    shoeId: string;
    milestoneMeters: number;        // 300000, 500000 or 700000
}

// A notification as shown in the bell panel
export interface NotificationListItem {
    id: string;
    shoeName: string;
    milestoneMeters: number;        // meters; convert to km only when displaying
    readAt: Date | null;            // null: unread
    createdAt: Date;
}
