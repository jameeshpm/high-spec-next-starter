import type { NextRequest } from "next/server";

import { hashPassword } from "@/lib/auth/password";
import { resetPasswordSchema } from "@/lib/auth/schemas";
import { hashOpaqueToken } from "@/lib/auth/tokens";
import { jsonError } from "@/lib/http/api-error";
import { jsonOk } from "@/lib/http/json-response";
import { parseJsonBody } from "@/lib/http/parse-json";
import { getClientIp } from "@/lib/http/client-ip";
import { prisma } from "@/lib/prisma";
import {
  RATE_LIMIT_MAX_PER_WINDOW,
  RATE_LIMIT_WINDOW_MS,
} from "@/lib/auth/constants";
import { allowMemoryRateLimit } from "@/lib/security/rate-limit-memory";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateKey = `reset:${ip}`;
  if (
    !allowMemoryRateLimit(
      rateKey,
      RATE_LIMIT_MAX_PER_WINDOW,
      RATE_LIMIT_WINDOW_MS,
    )
  ) {
    return jsonError(429, "RATE_LIMITED", "Too many requests");
  }

  const parsed = await parseJsonBody(request, resetPasswordSchema);
  if (!parsed.ok) {
    return parsed.response;
  }

  const { token, password } = parsed.data;
  const tokenHash = hashOpaqueToken(token);

  const row = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!row || row.expiresAt < new Date()) {
    return jsonError(400, "INVALID_TOKEN", "Reset link is invalid or expired");
  }

  const passwordHash = await hashPassword(password);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: row.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.deleteMany({
      where: { userId: row.userId },
    }),
    prisma.loginThrottle.deleteMany({ where: { email: row.user.email } }),
  ]);

  return jsonOk({ ok: true });
}
