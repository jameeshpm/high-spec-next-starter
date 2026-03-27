/**
 * @jest-environment node
 */
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock("@/backend/generated/prisma/client", () => ({
  Prisma: {
    PrismaClientKnownRequestError: class PrismaClientKnownRequestError extends Error {
      code: string;
      constructor(message: string, opts?: { code?: string }) {
        super(message);
        this.code = opts?.code ?? "";
      }
    },
  },
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      create: jest.fn(),
    },
  },
}));

jest.mock("@/lib/auth/password", () => ({
  hashPassword: jest
    .fn<(p: string) => Promise<string>>()
    .mockResolvedValue("hashed"),
}));

import { NextRequest } from "next/server";

import { POST } from "@/app/api/auth/register/route";
import { prisma } from "@/lib/prisma";

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 200 on successful registration", async () => {
    (prisma.user.create as unknown as jest.Mock).mockImplementation(() =>
      Promise.resolve({ id: "1" }),
    );

    const req = new NextRequest("http://localhost/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "1.1.1.1",
      },
      body: JSON.stringify({
        email: "User@Example.com",
        password: "passwordpassword",
        name: "Test",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
  });
});
