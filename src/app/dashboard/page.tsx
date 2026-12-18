import {Suspense} from "react";
import AddShoePanel from "@/app/shoes/_components/AddShoePanel";
import ShoeList from "@/app/shoes/_components/ShoeList";
import SyncButton from "@/app/activities/_components/SyncButton";
import TopBar from "@/app/account/_components/TopBar";

export default function DashboardPage() {


    return <div className="p-4">
        <TopBar />

        <AddShoePanel />

        <SyncButton />

        <Suspense fallback={<p className="mt-6 text-gray-500">Loading your shoes…</p>}>
            <ShoeList />
        </Suspense>
    </div>
}
