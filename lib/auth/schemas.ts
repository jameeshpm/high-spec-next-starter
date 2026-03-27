import { z } from "zod";

import { normalizeEmail } from "@/lib/auth/normalize-email";

export const registerSchema = z.object({
  email: z.string().email().transform(normalizeEmail),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1).max(120).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email().transform(normalizeEmail),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(64, "Invalid token"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const credentialsSchema = z.object({
  email: z.string().email().transform(normalizeEmail),
  password: z.string().min(1),
});
