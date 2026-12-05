import {syncActivitiesAction} from "@/app/activities/actions";

// Runs syncActivitiesAction; the action redirects back to the dashboard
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
