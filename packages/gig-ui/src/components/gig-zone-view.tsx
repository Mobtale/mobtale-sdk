import type { GigZoneViewProps } from "../types/gig-zone-view-props.js";
import { GigCard } from "./gig-card.js";
import { ZoneMessage } from "./zone-message.js";
import { ZoneSkeleton } from "./zone-skeleton.js";

export function GigZoneView({ state, copy, creditName, onPlay, onRetry, observeCard }: GigZoneViewProps) {
  switch (state.kind) {
    case "loading":
      return <ZoneSkeleton label={copy.zoneLoading} />;
    case "populated":
      return (
        <div class="mt-zone">
          {state.gigs.map((gig) => (
            <GigCard
              key={gig.deliveryId}
              gig={gig}
              copy={copy}
              creditName={creditName}
              onPlay={onPlay}
              {...(observeCard ? { cardRef: (element: Element | null) => observeCard(gig.deliveryId, element) } : {})}
            />
          ))}
        </div>
      );
    case "empty":
      return <ZoneMessage message={copy.zoneEmpty} />;
    case "dailyCapReached":
      return <ZoneMessage message={copy.zoneDailyCapReached} />;
    case "paused":
      return <ZoneMessage message={copy.zonePaused} />;
    case "offline":
      return <ZoneMessage message={copy.zoneOffline} />;
    case "error":
      return <ZoneMessage message={copy.zoneError} actionLabel={copy.retry} onAction={onRetry} />;
  }
}
