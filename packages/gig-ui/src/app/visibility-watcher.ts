import type {
  CreateIntersectionObserver,
  IntersectionEntryLike,
  IntersectionObserverLike,
} from "../types/intersection-observer-like.js";

// Reports when a gig card is at least `visibleRatio` on screen, and when it stops being.
export class VisibilityWatcher {
  private readonly observer: IntersectionObserverLike;
  private readonly elements = new Map<string, Element>();
  private readonly deliveries = new Map<Element, string>();

  constructor(
    createObserver: CreateIntersectionObserver,
    private readonly visibleRatio: number,
    private readonly onChange: (deliveryId: string, visible: boolean) => void,
  ) {
    this.observer = createObserver((entries) => this.handle(entries), { threshold: [0, visibleRatio] });
  }

  watch(deliveryId: string, element: Element | null): void {
    const previous = this.elements.get(deliveryId);
    if (previous === element) return;
    if (previous) {
      this.observer.unobserve(previous);
      this.deliveries.delete(previous);
      this.elements.delete(deliveryId);
      this.onChange(deliveryId, false);
    }
    if (!element) return;
    this.elements.set(deliveryId, element);
    this.deliveries.set(element, deliveryId);
    this.observer.observe(element);
  }

  disconnect(): void {
    this.observer.disconnect();
    this.elements.clear();
    this.deliveries.clear();
  }

  private handle(entries: IntersectionEntryLike[]): void {
    for (const entry of entries) {
      const deliveryId = this.deliveries.get(entry.target);
      if (deliveryId === undefined) continue;
      this.onChange(deliveryId, entry.isIntersecting && entry.intersectionRatio >= this.visibleRatio);
    }
  }
}
