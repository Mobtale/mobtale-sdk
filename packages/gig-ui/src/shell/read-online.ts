// networkChanged carries { online: boolean }.
export function readOnline(payload: Record<string, unknown>): boolean | undefined {
  return typeof payload.online === "boolean" ? payload.online : undefined;
}
