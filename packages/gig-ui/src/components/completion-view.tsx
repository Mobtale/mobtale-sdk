import { creditsText } from "../copy/credits-text.js";
import type { GigUiCopy } from "../types/gig-ui-copy.js";

export function CompletionView({
  copy,
  creditName,
  creditsEarned,
  balanceCredits,
  onClose,
}: {
  copy: GigUiCopy;
  creditName: string;
  creditsEarned: number;
  balanceCredits: number;
  onClose: () => void;
}) {
  return (
    <div class="mt-player-message mt-celebrate" role="status">
      <div class="mt-burst" aria-hidden="true" />
      <p class="mt-title">{copy.completedTitle(creditsText(creditsEarned, creditName))}</p>
      <p class="mt-body">{copy.completedBalance(creditsText(balanceCredits, creditName))}</p>
      <button type="button" class="mt-button" onClick={onClose}>
        {copy.close}
      </button>
    </div>
  );
}
