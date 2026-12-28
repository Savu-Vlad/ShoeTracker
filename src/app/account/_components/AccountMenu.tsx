"use client"

import {useState} from "react";
import type {SubmitEvent} from "react";
import Link from "next/link";
import ProfilePhoto from "@/app/account/_components/ProfilePhoto";
import {resyncAllActivities} from "@/app/account/actions";

// Profile photo button that toggles the account menu
export default function AccountMenu({ photoUrl }: {photoUrl: string | null}) {
    const [open, setOpen] = useState(false);

    function confirmResync(event: SubmitEvent<HTMLFormElement>) {
        const confirmed = window.confirm("This fetches your whole Strava history again. Continue?");
        if (!confirmed) {
            event.preventDefault();
        }
    }

    return (
        <div className="relative">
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

            {open && (
                <div
                    role="menu"
                    className="absolute left-0 top-full z-10 mt-2 w-56 rounded-lg border border-gray-200 bg-white p-1 shadow-lg"
                >
                    <Link
                        href="/account"
                        role="menuitem"
                        onClick={() => setOpen(false)}
                        className="block rounded-md px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100"
                    >
                        Settings
                    </Link>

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
