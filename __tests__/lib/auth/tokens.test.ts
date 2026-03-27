/**
 * @jest-environment node
 */
import { describe, expect, it } from "@jest/globals";

import { generatePasswordResetToken, hashOpaqueToken } from "@/lib/auth/tokens";

describe("reset tokens", () => {
  it("generates hex tokens and stable hashes", () => {
    const a = generatePasswordResetToken();
    const b = generatePasswordResetToken();
    expect(a).not.toBe(b);
    expect(a.length).toBe(64);
    expect(hashOpaqueToken(a)).toBe(hashOpaqueToken(a));
    expect(hashOpaqueToken(a)).not.toBe(hashOpaqueToken(b));
  });
});
