import type { SdkEvent } from "@mobtale/api-client";

// Splits events into batches whose JSON request body stays within maxBytes and
// maxEvents. An event too big for any batch is dropped, since no request could carry it.
export function splitByBodySize(events: SdkEvent[], maxBytes: number, maxEvents: number): SdkEvent[][] {
  const envelopeBytes = byteLength(JSON.stringify({ events: [] }));
  const batches: SdkEvent[][] = [];
  let batch: SdkEvent[] = [];
  let batchBytes = envelopeBytes;
  for (const event of events) {
    const eventBytes = byteLength(JSON.stringify(event)) + 1;
    if (envelopeBytes + eventBytes > maxBytes) continue;
    if (batch.length === maxEvents || batchBytes + eventBytes > maxBytes) {
      batches.push(batch);
      batch = [];
      batchBytes = envelopeBytes;
    }
    batch.push(event);
    batchBytes += eventBytes;
  }
  if (batch.length > 0) batches.push(batch);
  return batches;
}

function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}
