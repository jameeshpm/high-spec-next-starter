import { NextResponse } from "next/server";

import { applySecurityHeaders } from "@/lib/security/apply-security-headers";

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
  };
};

export function jsonError(
  status: number,
  code: string,
  message: string,
): NextResponse<ApiErrorBody> {
  const res = NextResponse.json<ApiErrorBody>(
    { error: { code, message } },
    { status },
  );
  return applySecurityHeaders(res);
}
