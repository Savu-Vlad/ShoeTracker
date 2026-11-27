/**
 * Authentication & Session Types
 */

import type { JWTPayload } from "jose";

export interface SessionPayload extends JWTPayload {
  userId: string;
}
