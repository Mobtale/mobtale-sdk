export type ResizeObserverLike = {
  observe(target: Element): void;
  disconnect(): void;
};

export type CreateResizeObserver = (callback: () => void) => ResizeObserverLike;
