import {verifySession} from "@/lib/auth/session";
import {getNotifications} from "@/lib/notifications/service";
import NotificationPanel from "@/app/notifications/_components/NotificationPanel";

// Loads the user's notifications for the bell in the top bar.
// Reads the session, so it's rendered inside <Suspense>.
export default async function NotificationBell() {
    const userId = await verifySession();
    const notifications = await getNotifications(userId);

    return <NotificationPanel notifications={notifications} />;
}
