import { createHash, randomBytes } from "node:crypto";

/** Opaque token sent to the user (hex). */
export function generatePasswordResetToken(): string {
  return randomBytes(32).toString("hex");
}

/** Store only a SHA-256 hash of the token in the database. */
export function hashOpaqueToken(plainToken: string): string {
  return createHash("sha256").update(plainToken, "utf8").digest("hex");
}
