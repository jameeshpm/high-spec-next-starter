"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordSchema } from "@/lib/auth/schemas";
import { readResponseJson } from "@/lib/http/read-response-json";

type ForgotValues = z.input<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  async function onSubmit(values: ForgotValues) {
    setFormError(null);
    const parsed = forgotPasswordSchema.safeParse(values);
    if (!parsed.success) {
      setFormError("Enter a valid email.");
      return;
    }
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    const data = await readResponseJson<{ error?: { message?: string } }>(res);
    if (!res.ok) {
      setFormError(data?.error?.message ?? "Request failed.");
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="max-w-sm space-y-2">
        <p className="text-sm">
          If an account exists for that email, you will receive reset
          instructions shortly.
        </p>
        <Link className="text-sm underline" href="/login">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <form
      className="flex max-w-sm flex-col gap-3"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-1">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          {...register("email")}
        />
        {errors.email ? (
          <p className="text-sm text-red-600">{errors.email.message}</p>
        ) : null}
      </div>
      {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>
      <p className="text-sm">
        <Link className="underline" href="/login">
          Back to login
        </Link>
      </p>
    </form>
  );
}
