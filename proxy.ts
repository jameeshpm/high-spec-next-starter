import type { NextFetchEvent, NextMiddleware, NextRequest } from "next/server";
import { withAuth } from "next-auth/middleware";

import { authOptions } from "@/auth.config";

const authProxy = withAuth({
  pages: authOptions.pages,
  callbacks: {
    authorized({ token, req }) {
      const pathname = req.nextUrl.pathname;
      if (
        pathname.startsWith("/login") ||
        pathname.startsWith("/register") ||
        pathname.startsWith("/forgot-password") ||
        pathname.startsWith("/reset-password")
      ) {
        return true;
      }
      return !!token;
    },
  },
}) as NextMiddleware;

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  return authProxy(request, event);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
