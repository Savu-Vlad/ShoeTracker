/**
 * Calls the Spring notification service, which sends the emails.
 * Only reports what happened; the caller saves the result.
 */

import type {EmailResult, MilestoneEmail} from "@/types/email";

// How long to wait for the service, so a stuck one doesn't block the sync
const TIMEOUT_MS = 5000;

export async function sendMilestoneEmail(email: MilestoneEmail): Promise<EmailResult> {
    return postToService("/notifications/email", email);
}

export async function sendConfirmationEmail(email: string, confirmationUrl: string): Promise<EmailResult> {
    // The names must match ConfirmationEmailRequest.java
    return postToService("/notifications/confirmation", {
        email: email,
        confirmationUrl: confirmationUrl,
    });
}

async function postToService(path: string, body: object): Promise<EmailResult> {
    const serviceUrl = process.env.NOTIFICATION_SERVICE_URL;
    const apiKey = process.env.NOTIFICATION_API_KEY;

    if (serviceUrl === undefined) {
        throw new Error("NOTIFICATION_SERVICE_URL is missing!");
    }

    if (apiKey === undefined) {
        throw new Error("NOTIFICATION_API_KEY is missing!");
    }

    let response: Response;

    // fetch only throws when there is no answer: the service is down or too slow
    try {
        response = await fetch(serviceUrl + path, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Api-Key": apiKey,
            },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
    } catch (err) {
        console.error("Notification service unreachable:", err);
        return "unavailable";
    }

    if (response.status === 204) {
        return "sent";
    }

    console.error("Notification service answered with status " + response.status);

    // The data itself is invalid, so sending it again would fail the same way
    if (response.status === 400) {
        return "rejected";
    }

    return "unavailable";
}
