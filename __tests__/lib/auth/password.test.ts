/**
 * @jest-environment node
 */
import { describe, expect, it } from "@jest/globals";

import {
  hashPassword,
  verifyPassword,
  verifyPasswordOrDummy,
} from "@/lib/auth/password";

describe("password helpers", () => {
  it("hashes and verifies a password", async () => {
    const hash = await hashPassword("correct-horse-battery-staple");
    await expect(
      verifyPassword("correct-horse-battery-staple", hash),
    ).resolves.toBe(true);
    await expect(verifyPassword("wrong", hash)).resolves.toBe(false);
  });

  it("verifyPasswordOrDummy rejects wrong password against dummy path", async () => {
    await expect(verifyPasswordOrDummy("wrong", null)).resolves.toBe(false);
  });
});
