import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";

function LoginFallback() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-8">
      <h1 className="text-xl font-semibold">Login</h1>
      <div className="h-40 animate-pulse rounded-md bg-muted" aria-hidden />
    </main>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    callbackUrl?: string;
    registered?: string;
    reset?: string;
  }>;
}) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({
  searchParams,
}: {
  searchParams: Promise<{
    callbackUrl?: string;
    registered?: string;
    reset?: string;
  }>;
}) {
  const sp = await searchParams;
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-8">
      <h1 className="text-xl font-semibold">Login</h1>
      {sp.registered ? (
        <p className="text-sm text-green-700">
          Account created. Sign in below.
        </p>
      ) : null}
      {sp.reset ? (
        <p className="text-sm text-green-700">
          Password updated. Sign in below.
        </p>
      ) : null}
      <LoginForm callbackUrl={sp.callbackUrl ?? "/dashboard"} />
    </main>
  );
}
