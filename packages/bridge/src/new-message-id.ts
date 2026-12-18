export function newMessageId(): string {
  return `msg_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;
}
