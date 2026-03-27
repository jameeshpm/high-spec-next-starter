import { NextResponse } from "next/server";

import { applySecurityHeaders } from "@/lib/security/apply-security-headers";

export function jsonOk<T>(data: T, status = 200): NextResponse<T> {
  const res = NextResponse.json(data, { status });
  return applySecurityHeaders(res);
}
