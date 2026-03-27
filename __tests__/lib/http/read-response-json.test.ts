/**
 * @jest-environment node
 */
import { describe, expect, it } from "@jest/globals";

import { readResponseJson } from "@/lib/http/read-response-json";

describe("readResponseJson", () => {
  it("returns undefined for empty body", async () => {
    const res = new Response("", { status: 200 });
    expect(await readResponseJson(res)).toBeUndefined();
  });

  it("parses JSON object", async () => {
    const res = new Response(JSON.stringify({ ok: true }), { status: 200 });
    expect(await readResponseJson<{ ok: boolean }>(res)).toEqual({ ok: true });
  });

  it("returns undefined for invalid JSON", async () => {
    const res = new Response("<html></html>", { status: 500 });
    expect(await readResponseJson(res)).toBeUndefined();
  });
});
