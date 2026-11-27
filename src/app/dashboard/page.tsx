import {Suspense} from "react";
import {redirect} from "next/navigation";
import {verifySession} from "@/lib/auth/session";
import {prisma} from "@/lib/prisma";
import AddShoePanel from "@/app/shoes/_components/AddShoePanel";
import ShoeList from "@/app/shoes/_components/ShoeList";
import SyncButton from "@/app/activities/_components/SyncButton";
import AccountMenu from "@/app/account/_components/AccountMenu";

// Loads the logged-in user's name and photo and greets them.
// It reads the session cookie (only known at request time), so it must be rendered inside <Suspense>.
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

    // Valid cookie but no user in the database (e.g. after a database reset)
    if (user === null) {
        redirect("/login");
    }

    // Build the greeting text first, so the photo + text layout is written only once below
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
        {/* "Welcome" shows immediately, then becomes the photo + "Welcome, <name>" once GreetUser has loaded */}
        <Suspense fallback={<p className="text-lg font-medium">Welcome</p>}>
            <GreetUser />
        </Suspense>

        <AddShoePanel />

        <SyncButton />

        {/* ShoeList reads the session and the database, so it waits inside its own <Suspense> */}
        <Suspense fallback={<p className="mt-6 text-gray-500">Loading your shoes…</p>}>
            <ShoeList />
        </Suspense>
    </div>
}
