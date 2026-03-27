import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { credentialsSchema } from "@/lib/auth/schemas";
import {
  clearLoginThrottle,
  isLoginLocked,
  recordLoginFailure,
} from "@/lib/auth/login-throttle";
import { verifyPasswordOrDummy } from "@/lib/auth/password";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }
        const { email, password } = parsed.data;

        if (await isLoginLocked(email)) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        const valid = await verifyPasswordOrDummy(
          password,
          user?.passwordHash ?? null,
        );

        if (!user || !valid) {
          if (user) {
            await recordLoginFailure(email);
          }
          return null;
        }

        await clearLoginThrottle(email);

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          role: user.role,
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "USER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "USER" | "ADMIN";
      }
      return session;
    },
  },
};
