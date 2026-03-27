import type { DefaultSession } from "next-auth";

/** Mirrors Prisma `UserRole`; kept inline to avoid coupling to generated client in ambient types. */
type AppUserRole = "USER" | "ADMIN";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AppUserRole;
    } & DefaultSession["user"];
  }

  interface User {
    role?: AppUserRole;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: AppUserRole;
  }
}
