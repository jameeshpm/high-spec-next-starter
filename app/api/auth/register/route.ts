import { Prisma } from "@/backend/generated/prisma/client";
import type { NextRequest } from "next/server";

import { hashPassword } from "@/lib/auth/password";
import { registerSchema } from "@/lib/auth/schemas";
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
  const rateKey = `register:${ip}`;
  if (
    !allowMemoryRateLimit(
      rateKey,
      RATE_LIMIT_MAX_PER_WINDOW,
      RATE_LIMIT_WINDOW_MS,
    )
  ) {
    return jsonError(429, "RATE_LIMITED", "Too many requests");
  }

  const parsed = await parseJsonBody(request, registerSchema);
  if (!parsed.ok) {
    return parsed.response;
  }

  const { email, password, name } = parsed.data;

  try {
    const passwordHash = await hashPassword(password);
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: name ?? null,
        role: "USER",
      },
    });
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2002"
    ) {
      return jsonError(409, "EMAIL_EXISTS", "Email already registered");
    }
    throw e;
  }

  return jsonOk({ ok: true });
}
