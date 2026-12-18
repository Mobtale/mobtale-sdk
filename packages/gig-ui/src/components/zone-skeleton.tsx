export function ZoneSkeleton({ label }: { label: string }) {
  return (
    <div class="mt-card mt-skeleton" role="status" aria-busy="true" aria-label={label}>
      <div class="mt-skeleton-thumb" />
      <div class="mt-skeleton-line" />
      <div class="mt-skeleton-line mt-short" />
    </div>
  );
}
