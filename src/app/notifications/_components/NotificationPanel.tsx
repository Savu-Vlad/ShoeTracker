"use client"

import {useEffect, useRef, useState} from "react";
import {Bell} from "lucide-react";
import {markNotificationsAsReadAction} from "@/app/notifications/actions";
import {getMilestoneMessage} from "@/lib/notifications/messages";
import type {NotificationListItem} from "@/types/notification";

// Bell button with the unread badge; toggles the list of notifications
export default function NotificationPanel({ notifications }: {notifications: NotificationListItem[]}) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // While the panel is open, a click outside the bell and the panel closes it
    useEffect(() => {
        if (!open) {
            return;
        }

        function closeOnOutsideClick(event: PointerEvent) {
            const container = containerRef.current;
            // A Node is any item in the page (an element or text).
            if (container !== null && !container.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        document.addEventListener("pointerdown", closeOnOutsideClick);

        return () => {
            document.removeEventListener("pointerdown", closeOnOutsideClick);
        };
    }, [open]);

    const unreadCount = notifications.filter((notification) => notification.readAt === null).length;

    let buttonLabel = "Notifications";
    if (unreadCount > 0) {
        buttonLabel = "Notifications, " + unreadCount + " unread";
    }

    async function togglePanel() {
        const opening = !open;
        setOpen(opening);

        // Opening the panel counts as reading everything in it
        if (opening && unreadCount > 0) {
            await markNotificationsAsReadAction();
        }
    }

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={togglePanel}
                aria-expanded={open}
                aria-label={buttonLabel}
                className="relative flex size-12 cursor-pointer items-center justify-center rounded-lg text-gray-700 transition hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-[#FC5200]"
            >
                <Bell className="size-6" />

                {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FC5200] px-1 text-xs font-medium text-white">
                        {unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full z-10 mt-2 max-h-96 w-80 max-w-[calc(100vw-4rem)] overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                    {notifications.length === 0 && (
                        <p className="px-3 py-2 text-sm text-gray-500">No notifications yet</p>
                    )}

                    {notifications.length > 0 && (
                        <ul>
                            {notifications.map((notification) => (
                                <li key={notification.id} className="px-3 py-2 text-sm text-gray-700">
                                    <p>
                                        <span className="font-medium">{notification.shoeName}</span>
                                        {" " + getMilestoneMessage(notification.milestoneMeters)}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {notification.createdAt.toLocaleDateString("en-GB")}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
