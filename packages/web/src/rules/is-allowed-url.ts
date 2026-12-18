// https anywhere, http only on this machine for local development.
export function isAllowedUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.username || url.password || url.hash) return false;
    return url.protocol === "https:" || (url.protocol === "http:" && isLocal);
  } catch {
    return false;
  }
}
