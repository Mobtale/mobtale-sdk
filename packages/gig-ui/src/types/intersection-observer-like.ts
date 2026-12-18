export type IntersectionEntryLike = {
  target: Element;
  isIntersecting: boolean;
  intersectionRatio: number;
};

export type IntersectionObserverLike = {
  observe(element: Element): void;
  unobserve(element: Element): void;
  disconnect(): void;
};

export type CreateIntersectionObserver = (
  callback: (entries: IntersectionEntryLike[]) => void,
  options: { threshold: number[] },
) => IntersectionObserverLike;
