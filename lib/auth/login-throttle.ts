import { prisma } from "@/lib/prisma";

import {
  LOGIN_LOCKOUT_MS,
  MAX_FAILED_LOGIN_ATTEMPTS,
} from "@/lib/auth/constants";

export async function isLoginLocked(email: string): Promise<boolean> {
  const row = await prisma.loginThrottle.findUnique({
    where: { email },
    select: { lockedUntil: true },
  });
  if (!row?.lockedUntil) return false;
  return row.lockedUntil > new Date();
}

export async function recordLoginFailure(email: string): Promise<void> {
  const now = new Date();
  const existing = await prisma.loginThrottle.findUnique({
    where: { email },
  });

  if (!existing) {
    await prisma.loginThrottle.create({
      data: {
        email,
        failedAttempts: 1,
        lockedUntil: null,
      },
    });
    return;
  }

  if (existing.lockedUntil && existing.lockedUntil > now) {
    return;
  }

  const failedAttempts =
    existing.lockedUntil && existing.lockedUntil <= now
      ? 1
      : existing.failedAttempts + 1;

  const lockedUntil =
    failedAttempts >= MAX_FAILED_LOGIN_ATTEMPTS
      ? new Date(now.getTime() + LOGIN_LOCKOUT_MS)
      : null;

  await prisma.loginThrottle.update({
    where: { email },
    data: {
      failedAttempts,
      lockedUntil,
    },
  });
}

export async function clearLoginThrottle(email: string): Promise<void> {
  await prisma.loginThrottle.deleteMany({ where: { email } });
}
