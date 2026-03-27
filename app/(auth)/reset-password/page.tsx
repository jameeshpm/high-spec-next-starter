import Link from "next/link";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

function ResetPasswordFallback() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-8">
      <h1 className="text-xl font-semibold">Reset password</h1>
      <div className="h-40 animate-pulse rounded-md bg-muted" aria-hidden />
    </main>
  );
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPasswordPageContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  if (!token) {
    return (
      <main className="mx-auto flex max-w-md flex-col gap-4 p-8">
        <p className="text-sm">Missing or invalid reset link.</p>
        <Link className="text-sm underline" href="/forgot-password">
          Request a new link
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-8">
      <h1 className="text-xl font-semibold">Reset password</h1>
      <ResetPasswordForm token={token} />
    </main>
  );
}
