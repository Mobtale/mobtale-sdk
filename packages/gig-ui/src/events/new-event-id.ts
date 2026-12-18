export function newEventId(): string {
  return `evt_${crypto.randomUUID().replaceAll("-", "")}`;
}
