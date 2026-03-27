import bcrypt from "bcryptjs";

import { BCRYPT_ROUNDS } from "@/lib/auth/constants";

let dummyPasswordHash: string | null = null;

function getDummyPasswordHash(): string {
  if (!dummyPasswordHash) {
    dummyPasswordHash = bcrypt.hashSync(
      "__nextauth_dummy_compare__",
      BCRYPT_ROUNDS,
    );
  }
  return dummyPasswordHash;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** Constant-time-ish path when email is unknown (mitigates trivial timing leaks). */
export async function verifyPasswordOrDummy(
  plain: string,
  hash: string | null,
): Promise<boolean> {
  const target = hash ?? getDummyPasswordHash();
  return bcrypt.compare(plain, target);
}
