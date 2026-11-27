import {syncActivitiesAction} from "@/app/activities/actions";

// "Sync with Strava" button: submits a form that runs syncActivitiesAction on the server,
// which saves new Strava activities and reloads the dashboard.
// No "use client" needed: a plain form can call a Server Action by itself.
export default function SyncButton() {
    return (
        <form action={syncActivitiesAction} className="mt-3">
            <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#FC5200] px-4 py-2 font-medium text-white transition hover:bg-[#E04900] active:scale-95"
            >
                Sync with Strava
            </button>
        </form>
    );
}
