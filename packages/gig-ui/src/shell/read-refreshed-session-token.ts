export function readRefreshedSessionToken(payload: Record<string, unknown>): string | undefined {
  const token = payload["sessionToken"];
  return typeof token === "string" && token.length > 0 ? token : undefined;
}
