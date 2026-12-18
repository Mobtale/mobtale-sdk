// lifecycle carries { state: "foreground" | "background" }.
export function readForeground(payload: Record<string, unknown>): boolean | undefined {
  if (payload.state === "foreground") return true;
  if (payload.state === "background") return false;
  return undefined;
}
