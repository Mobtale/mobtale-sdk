// The loader passes its own origin in the frame URL; the UI only talks to that origin.
export function readShellOrigin(search: string): string | undefined {
  const value = new URLSearchParams(search).get("shellOrigin");
  if (!value) return undefined;
  try {
    const url = new URL(value);
    const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.protocol !== "https:" && !(url.protocol === "http:" && isLocal)) return undefined;
    return url.origin === value ? value : undefined;
  } catch {
    return undefined;
  }
}
