/**
 * Confirmation of email addresses: creates the random token that goes in the emailed link.
 * Only the token's hash is stored, so the database alone isn't enough to confirm an address.
 */

import {createHash, randomBytes} from "node:crypto";
import {prisma} from "@/lib/prisma";

const TOKEN_BYTES = 32;
const TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000; // 24 hours

function hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
}

// Returns the token for the link. It replaces the user's previous one, so older links stop working.
export async function createConfirmationToken(userId: string): Promise<string> {
    // base64url only uses characters that are safe in a URL
    const token = randomBytes(TOKEN_BYTES).toString("base64url");

    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            emailTokenHash: hashToken(token),
            emailTokenExpiresAt: new Date(Date.now() + TOKEN_LIFETIME_MS),
        },
    });

    return token;
}
