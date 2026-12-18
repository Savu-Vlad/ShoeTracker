"use server"

import {refresh} from "next/cache";
import {verifySession} from "@/lib/auth/session";
import {markNotificationsAsRead} from "@/lib/notifications/service";

// Marks the user's notifications as read, then reloads the page data so the unread badge clears
export async function markNotificationsAsReadAction() {
    const userId = await verifySession();
    await markNotificationsAsRead(userId);
    refresh();
}
