/**
 * Parse JSON from a fetch {@link Response}. Empty bodies return `undefined`
 * instead of throwing (unlike {@link Response#json}).
 */
export async function readResponseJson<T>(
  res: Response,
): Promise<T | undefined> {
  const text = await res.text();
  if (!text.trim()) return undefined;
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined;
  }
}
