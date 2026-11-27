"use client"

import {useState} from "react";
import type {SubmitEvent} from "react";
import ProfilePhoto from "@/app/account/_components/ProfilePhoto";
import {resyncAllActivities} from "@/app/account/actions";

// The profile photo as a button: hovering darkens it slightly, clicking opens/closes a small menu below it.
// Client component because it keeps the open/closed state and reacts to clicks.
export default function AccountMenu({ photoUrl }: {photoUrl: string | null}) {
    const [open, setOpen] = useState(false);

    // Asks for confirmation before re-importing; event.preventDefault() cancels the form submit
    function confirmResync(event: SubmitEvent<HTMLFormElement>) {
        const confirmed = window.confirm("This fetches your whole Strava history again. Continue?");
        if (!confirmed) {
            event.preventDefault();
        }
    }

    return (
        // relative: the menu below is positioned relative to this box
        <div className="relative">
            {/* The photo is inside a real <button>, so it works with the keyboard and screen readers too */}
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="Account menu"
                className="block cursor-pointer rounded-lg transition hover:shadow-lg hover:brightness-90 focus-visible:outline-2 focus-visible:outline-[#FC5200]"
            >
                <ProfilePhoto photoUrl={photoUrl} />
            </button>

            {/* The menu, only rendered while open. absolute + top-full: placed right below the photo */}
            {open && (
                <div
                    role="menu"
                    className="absolute left-0 top-full z-10 mt-2 w-56 rounded-lg border border-gray-200 bg-white p-1 shadow-lg"
                >
                    {/* A form so the Server Action runs on submit, like the Sync button */}
                    <form action={resyncAllActivities} onSubmit={confirmResync}>
                        <button
                            type="submit"
                            role="menuitem"
                            className="w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-gray-700 transition hover:bg-gray-100"
                        >
                            Re-import all activities
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
