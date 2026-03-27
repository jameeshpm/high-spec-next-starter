/**
 * @jest-environment node
 */
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock("@/lib/prisma", () => ({
  prisma: {
    loginThrottle: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      deleteMany: jest.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";

import {
  clearLoginThrottle,
  isLoginLocked,
  recordLoginFailure,
} from "@/lib/auth/login-throttle";

describe("login throttle", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("isLoginLocked is true when lockedUntil is in the future", async () => {
    (
      prisma.loginThrottle.findUnique as unknown as jest.Mock
    ).mockImplementation(() =>
      Promise.resolve({
        lockedUntil: new Date(Date.now() + 60_000),
      }),
    );
    await expect(isLoginLocked("a@b.com")).resolves.toBe(true);
  });

  it("clearLoginThrottle calls deleteMany", async () => {
    await clearLoginThrottle("a@b.com");
    expect(prisma.loginThrottle.deleteMany).toHaveBeenCalledWith({
      where: { email: "a@b.com" },
    });
  });

  it("recordLoginFailure creates row when none exists", async () => {
    (
      prisma.loginThrottle.findUnique as unknown as jest.Mock
    ).mockImplementation(() => Promise.resolve(null));
    await recordLoginFailure("a@b.com");
    expect(prisma.loginThrottle.create).toHaveBeenCalled();
  });
});
