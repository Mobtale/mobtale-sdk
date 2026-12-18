import type { CreateResizeObserver, ResizeObserverLike } from "../types/resize-observer-like.js";

// Tells the shell how tall the Gig UI's content is, whenever that changes, so the
// frame can fit it instead of scrolling inside the host page.
export class FrameHeightReporter {
  private readonly observer: ResizeObserverLike;
  private lastHeightPx: number | undefined;

  constructor(
    createObserver: CreateResizeObserver,
    private readonly measure: () => number,
    private readonly report: (heightPx: number) => void,
  ) {
    this.observer = createObserver(() => this.check());
  }

  observe(element: Element): void {
    this.observer.observe(element);
    this.check();
  }

  disconnect(): void {
    this.observer.disconnect();
  }

  private check(): void {
    const heightPx = Math.ceil(this.measure());
    if (!Number.isFinite(heightPx) || heightPx <= 0 || heightPx === this.lastHeightPx) return;
    this.lastHeightPx = heightPx;
    this.report(heightPx);
  }
}
