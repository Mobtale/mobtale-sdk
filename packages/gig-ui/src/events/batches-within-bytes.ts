import type { SdkEvent } from "@mobtale/api-client";

// Splits events, oldest first, into batches of at most maxEvents whose JSON
// request bodies together stay within maxBytes. Events past the budget are left out.
export function batchesWithinBytes(events: SdkEvent[], maxBytes: number, maxEvents: number): SdkEvent[][] {
  const envelopeBytes = byteLength(JSON.stringify({ events: [] }));
  const batches: SdkEvent[][] = [];
  let batch: SdkEvent[] = [];
  let totalBytes = 0;
  for (const event of events) {
    const startsBatch = batch.length === 0 || batch.length === maxEvents;
    const eventBytes = byteLength(JSON.stringify(event)) + (startsBatch ? envelopeBytes : 1);
    if (totalBytes + eventBytes > maxBytes) break;
    if (startsBatch && batch.length > 0) {
      batches.push(batch);
      batch = [];
    }
    batch.push(event);
    totalBytes += eventBytes;
  }
  if (batch.length > 0) batches.push(batch);
  return batches;
}

function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}
