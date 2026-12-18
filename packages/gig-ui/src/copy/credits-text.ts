export function creditsText(count: number, creditName: string): string {
  return `${count.toLocaleString("en-IN")} ${creditName}`;
}
