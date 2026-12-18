import type { Gig } from "@mobtale/api-client";
import { creditsText } from "../copy/credits-text.js";
import type { GigUiCopy } from "../types/gig-ui-copy.js";

export function GigCard({
  gig,
  copy,
  creditName,
  onPlay,
  cardRef,
}: {
  gig: Gig;
  copy: GigUiCopy;
  creditName: string;
  onPlay: (gig: Gig) => void;
  cardRef?: (element: Element | null) => void;
}) {
  return (
    <article class="mt-card mt-gig" data-delivery-id={gig.deliveryId} {...(cardRef ? { ref: cardRef } : {})}>
      <img class="mt-thumb" src={gig.creative.thumbnailUrl} alt="" loading="lazy" decoding="async" />
      <p class="mt-brand">{gig.brand.name}</p>
      <p class="mt-body">{copy.cardReward(creditsText(gig.rewardCredits, creditName))}</p>
      <button type="button" class="mt-button" onClick={() => onPlay(gig)}>
        {copy.start}
      </button>
    </article>
  );
}
