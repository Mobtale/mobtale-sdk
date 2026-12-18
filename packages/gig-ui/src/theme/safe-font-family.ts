// A partner font goes into a CSS value, so anything that could end the declaration is refused.
export function safeFontFamily(value: string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= 200 && /^[\w\s,'"-]+$/.test(trimmed) ? trimmed : fallback;
}
