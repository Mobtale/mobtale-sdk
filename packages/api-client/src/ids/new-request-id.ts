export function newRequestId(): string {
  return `req_${crypto.randomUUID().replaceAll("-", "")}`;
}
