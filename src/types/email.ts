export interface EmailSettings {
    emailAddress: string | null;
    emailConfirmedAt: Date | null;
    emailConsentAt:   Date | null;
}

// What saveEmailAction returns to the form
export interface EmailFormState {
    error: string | null;
    enteredEmail: string;
}

// Sent to the Spring service as JSON; the names must match EmailNotificationRequest.java
export interface MilestoneEmail {
    notificationId: string;
    email: string;
    shoeName: string;
    shoeBrand: string | null;
    totalDistanceMeters: number;
    message: string;
}

// sent: accepted by the mail server; rejected: retrying won't help; unavailable: try again later
export type EmailResult = "sent" | "rejected" | "unavailable";
