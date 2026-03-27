import { getServerSession } from "next-auth/next";

import { authOptions } from "@/auth.config";

export function getAppSession() {
  return getServerSession(authOptions);
}
