// The Gig UI only talks to the origin named here, so it must be the host page's own.
export function frameSrc(gigUiUrl: string, shellOrigin: string): string {
  const url = new URL(gigUiUrl);
  url.searchParams.set("shellOrigin", shellOrigin);
  return url.toString();
}
