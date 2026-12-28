"use server"

import {refresh} from "next/cache";
import {redirect} from "next/navigation";
import {verifySession} from "@/lib/auth/session";
import {resetLastSynced, syncStravaActivities} from "@/lib/activities/sync";
import {removeEmail, saveEmail, setEmailNotifications} from "@/lib/email/service";
import type {EmailFormState} from "@/types/email";

// The longest address that email servers accept
const MAX_EMAIL_LENGTH = 254;
// Only checks for the shape something@domain.tld; the confirmation link proves the address is real
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Re-fetches the full Strava history to restore missing activities
export async function resyncAllActivities() {
    const userId = await verifySession();

    await resetLastSynced(userId);
    await syncStravaActivities(userId);

    redirect("/dashboard");
}

export async function saveEmailAction(previousState: EmailFormState, data: FormData): Promise<EmailFormState> {
    const userId = await verifySession();

    const rawEmail = data.get("email");

    if (typeof rawEmail !== "string" || rawEmail.trim() === "") {
        return {error: "Enter your email address", enteredEmail: ""};
    }

    const email = rawEmail.trim();

    if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
        return {error: "This email address doesn't look right", enteredEmail: email};
    }

    await saveEmail(userId, email);
    refresh();

    return {error: null, enteredEmail: email};
}

// The form sends enabled = "true" or "false"
export async function setEmailNotificationsAction(data: FormData) {
    const userId = await verifySession();

    const enabled = data.get("enabled") === "true";

    await setEmailNotifications(userId, enabled);
    refresh();
}

export async function removeEmailAction() {
    const userId = await verifySession();

    await removeEmail(userId);
    refresh();
}
