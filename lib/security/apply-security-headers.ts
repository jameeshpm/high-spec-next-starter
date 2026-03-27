import type { NextResponse } from "next/server";

/**
 * Applies Helmet-style HTTP headers suitable for JSON API route handlers.
 * Content-Security-Policy is omitted for API responses (primarily non-HTML).
 */
const HELMET_LIKE_API_HEADERS: Record<string, string> = {
  "X-DNS-Prefetch-Control": "off",
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "X-Download-Options": "noopen",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Origin-Agent-Cluster": "?1",
  "X-XSS-Protection": "0",
};

export function applySecurityHeaders<T extends NextResponse>(response: T): T {
  for (const [key, value] of Object.entries(HELMET_LIKE_API_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}
