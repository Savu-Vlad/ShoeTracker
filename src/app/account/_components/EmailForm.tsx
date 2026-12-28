"use client"

import {useActionState} from "react";
import {removeEmailAction, saveEmailAction, setEmailNotificationsAction} from "@/app/account/actions";
import type {EmailSettings} from "@/types/email";

const secondaryButtonClasses = "cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 transition hover:bg-gray-100";

// Enter or change the email address, turn the emails on or off, and remove the address
export default function EmailForm({ settings }: {settings: EmailSettings}) {
    let savedEmail = "";
    if (settings.emailAddress !== null) {
        savedEmail = settings.emailAddress;
    }

    const [state, formAction, pending] = useActionState(saveEmailAction, {
        error: null,
        enteredEmail: savedEmail,
    });

    const emailsAreOn = settings.emailConsentAt !== null;

    let status = "Emails are turned off.";
    let toggleLabel = "Turn on emails";
    let toggleValue = "true";

    if (emailsAreOn) {
        toggleLabel = "Turn off emails";
        toggleValue = "false";

        if (settings.emailConfirmedAt === null) {
            status = "This address isn't confirmed yet.";
        } else {
            status = "Emails are turned on.";
        }
    }

    return (
        <div className="flex max-w-sm flex-col gap-4">
            <form action={formAction} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                    <span className="text-sm font-medium">Email address</span>
                    <input type="email" name="email" placeholder="you@example.com" required maxLength={254}
                           autoComplete="email" defaultValue={state.enteredEmail}
                           className="rounded-lg border border-gray-300 px-3 py-2" />
                </label>

                {state.error !== null && (
                    <p role="alert" className="text-sm text-red-700">{state.error}</p>
                )}

                <p className="text-sm text-gray-600">
                    By saving, you agree to get an email when one of your shoes reaches 300, 500 or 700 km.
                    You can turn this off at any time.
                </p>

                <button type="submit" disabled={pending}
                        className="self-start cursor-pointer rounded-lg bg-[#C2410C] px-4 py-2 font-medium text-white transition hover:bg-[#9A3412] active:scale-95 disabled:cursor-default disabled:opacity-60">
                    Save
                </button>
            </form>

            {settings.emailAddress !== null && (
                <div className="flex flex-col gap-3 border-t border-gray-200 pt-4">
                    <p className="text-sm text-gray-700">{status}</p>

                    <div className="flex gap-2">
                        <form action={setEmailNotificationsAction}>
                            <input type="hidden" name="enabled" value={toggleValue} />
                            <button type="submit" className={secondaryButtonClasses}>{toggleLabel}</button>
                        </form>

                        <form action={removeEmailAction}>
                            <button type="submit" className={secondaryButtonClasses}>Remove email</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
