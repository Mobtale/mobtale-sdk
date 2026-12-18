// Only the window that embeds the UI, at the origin it announced, may talk to it.
export function isFromShell(
  event: { source: unknown; origin: string },
  shellWindow: unknown,
  shellOrigin: string,
): boolean {
  return event.source === shellWindow && event.origin === shellOrigin;
}
