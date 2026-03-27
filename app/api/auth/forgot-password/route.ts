import type { NextRequest } from "next/server";

import { PASSWORD_RESET_TTL_MS } from "@/lib/auth/constants";
import { forgotPasswordSchema } from "@/lib/auth/schemas";
import { generatePasswordResetToken, hashOpaqueToken } from "@/lib/auth/tokens";
import { sendPasswordResetEmail } from "@/lib/email/mailer";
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

const GENERIC_OK = {
  ok: true as const,
  message:
    "If an account exists for that email, you will receive reset instructions shortly.",
};

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateKey = `forgot:${ip}`;
  if (
    !allowMemoryRateLimit(
      rateKey,
      RATE_LIMIT_MAX_PER_WINDOW,
      RATE_LIMIT_WINDOW_MS,
    )
  ) {
    return jsonError(429, "RATE_LIMITED", "Too many requests");
  }

  const parsed = await parseJsonBody(request, forgotPasswordSchema);
  if (!parsed.ok) {
    return parsed.response;
  }

  const { email } = parsed.data;

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  });

  if (!user) {
    return jsonOk(GENERIC_OK);
  }

  const plainToken = generatePasswordResetToken();
  const tokenHash = hashOpaqueToken(plainToken);
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  const baseUrl = process.env.NEXTAUTH_URL?.replace(/\/$/, "") ?? "";
  const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(plainToken)}`;

  try {
    await sendPasswordResetEmail({ to: user.email, resetUrl });
  } catch {
    await prisma.passwordResetToken.deleteMany({
      where: { tokenHash },
    });
    return jsonError(
      503,
      "EMAIL_UNAVAILABLE",
      "Password reset email could not be sent",
    );
  }

  return jsonOk(GENERIC_OK);
}
