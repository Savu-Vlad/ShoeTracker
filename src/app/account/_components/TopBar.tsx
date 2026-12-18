import {verifySession} from "@/lib/auth/session";
import {prisma} from "@/lib/prisma";
import {redirect} from "next/navigation";
import AccountMenu from "@/app/account/_components/AccountMenu";
import NotificationBell from "@/app/notifications/_components/NotificationBell";
import {Suspense} from "react";

// Greeting and account menu. Reads the session, so it's rendered inside <Suspense>.
async function GreetUser() {
    const userId = await verifySession();

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            firstname: true,
            lastname: true,
            profilePicture: true,
        }
    });

    // Session points to a user that no longer exists
    if (user === null) {
        redirect("/login");
    }

    let greeting = "Welcome";

    if (user.firstname === null && user.lastname !== null) {
        greeting = "Welcome, " + user.lastname;
    }

    if (user.firstname !== null && user.lastname === null) {
        greeting = "Welcome, " + user.firstname;
    }

    if (user.firstname !== null && user.lastname !== null) {
        greeting = "Welcome, " + user.firstname + " " + user.lastname;
    }

    return <div className="flex items-center gap-3">
        <AccountMenu photoUrl={user.profilePicture} />
        <p className="text-lg font-medium">{greeting}</p>
    </div>;
}

export default function TopBar() {
    return <header className="flex items-center justify-between p-4 bg-gray-100 rounded-xl">
        <Suspense fallback={<p className="flex h-12 items-center text-lg font-medium">Welcome</p>}>
            <GreetUser />
        </Suspense>

        <Suspense fallback={null}>
            <NotificationBell />
        </Suspense>
    </header>;
}
