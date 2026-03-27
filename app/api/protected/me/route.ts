import { getAppSession } from "@/lib/auth/session";
import { jsonError } from "@/lib/http/api-error";
import { jsonOk } from "@/lib/http/json-response";

export async function GET() {
  const session = await getAppSession();
  if (!session?.user) {
    return jsonError(401, "UNAUTHORIZED", "Authentication required");
  }

  return jsonOk({
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: session.user.role,
    },
  });
}
