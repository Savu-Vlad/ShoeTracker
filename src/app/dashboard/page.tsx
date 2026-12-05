import {Suspense} from "react";
import {redirect} from "next/navigation";
import {verifySession} from "@/lib/auth/session";
import {prisma} from "@/lib/prisma";
import AddShoePanel from "@/app/shoes/_components/AddShoePanel";
import ShoeList from "@/app/shoes/_components/ShoeList";
import SyncButton from "@/app/activities/_components/SyncButton";
import AccountMenu from "@/app/account/_components/AccountMenu";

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

export default function DashboardPage() {


    return <div className="p-4">
        <Suspense fallback={<p className="text-lg font-medium">Welcome</p>}>
            <GreetUser />
        </Suspense>

        <AddShoePanel />

        <SyncButton />

        <Suspense fallback={<p className="mt-6 text-gray-500">Loading your shoes…</p>}>
            <ShoeList />
        </Suspense>
    </div>
}
