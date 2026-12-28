/**
 * The user's email address and their choice to receive notification emails.
 * Every function is scoped to the userId passed by the caller.
 */

import type {EmailSettings} from "@/types/email";
import {prisma} from "@/lib/prisma";

export async function getEmailSettings(userId: string): Promise<EmailSettings> {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            emailAddress: true,
            emailConfirmedAt: true,
            emailConsentAt: true,
        },
    });

    if (user === null) {
        throw new Error("User not found");
    }

    return user;
}

// Saves a new or changed address. The caller has already checked its format.
export async function saveEmail(userId: string, email: string): Promise<void> {
    const current = await getEmailSettings(userId);

    // A different address has to be confirmed again
    let confirmedAt = current.emailConfirmedAt;
    if (current.emailAddress !== email) {
        confirmedAt = null;
    }

    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            emailAddress: email,
            emailConfirmedAt: confirmedAt,
            emailConsentAt: new Date(),
        },
    });
}

// Turns the emails on or off; the address is kept either way
export async function setEmailNotifications(userId: string, enabled: boolean): Promise<void> {
    let consentAt: Date | null = null;
    if (enabled) {
        consentAt = new Date();
    }

    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            emailConsentAt: consentAt,
        },
    });
}

export async function removeEmail(userId: string): Promise<void> {
    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            emailAddress: null,
            emailConfirmedAt: null,
            emailConsentAt: null,
        },
    });
}

export function canReceiveEmail(settings: EmailSettings): boolean {
    return settings.emailAddress !== null && settings.emailConsentAt !== null && settings.emailConfirmedAt !== null;
}
