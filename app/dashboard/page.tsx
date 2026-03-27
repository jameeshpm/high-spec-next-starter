import Link from "next/link";
import { Suspense } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { getAppSession } from "@/lib/auth/session";

function DashboardFallback() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-8">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <div className="h-24 animate-pulse rounded-md bg-muted" aria-hidden />
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const session = await getAppSession();

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-8">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      {session?.user ? (
        <div className="flex flex-col gap-3 text-sm">
          <p>Signed in as {session.user.email}</p>
          <p>Role: {session.user.role}</p>
          <Link className="underline" href="/api/protected/me">
            GET /api/protected/me
          </Link>
          <SignOutButton />
        </div>
      ) : (
        <p className="text-sm">No session (proxy should redirect).</p>
      )}
    </main>
  );
}
