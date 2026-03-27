import type { NextRequest } from "next/server";
import type { z } from "zod";

import { jsonError } from "@/lib/http/api-error";

export async function parseJsonBody<S extends z.ZodType>(
  request: NextRequest,
  schema: S,
): Promise<
  | { ok: true; data: z.output<S> }
  | {
      ok: false;
      response: ReturnType<typeof jsonError>;
    }
> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: jsonError(400, "INVALID_JSON", "Request body must be JSON"),
    };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? "Validation failed";
    return {
      ok: false,
      response: jsonError(400, "VALIDATION_ERROR", first),
    };
  }
  return { ok: true, data: parsed.data };
}
