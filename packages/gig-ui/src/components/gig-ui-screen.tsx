import type { GigUiScreenProps } from "../types/gig-ui-screen-props.js";
import { GigPlayerView } from "./gig-player-view.js";
import { GigZoneView } from "./gig-zone-view.js";
import { ThemeRoot } from "./theme-root.js";

// The player covers the zone while a gig is open; the zone keeps its state underneath.
export function GigUiScreen(props: GigUiScreenProps) {
  const { state, controller, copy, creditName } = props;
  return (
    <ThemeRoot theme={props.theme} prefersDark={props.prefersDark}>
      {state.player ? (
        <GigPlayerView
          state={state.player}
          copy={copy}
          creditName={creditName}
          preferredVideoHeightPx={props.preferredVideoHeightPx}
          loadHls={props.loadHls}
          onVideoReady={() => controller.videoReady()}
          onVideoProgress={(progressPct) => controller.videoProgress(progressPct)}
          onVideoEnded={() => controller.videoEnded()}
          onVideoFailed={() => controller.videoFailed()}
          onAnswer={(answerOptionId) => void controller.answer(answerOptionId)}
          onClose={() => controller.closePlayer()}
        />
      ) : (
        <GigZoneView
          state={state.zone}
          copy={copy}
          creditName={creditName}
          onPlay={(gig) => void controller.play(gig)}
          onRetry={() => void controller.loadZone()}
          {...(props.observeCard ? { observeCard: props.observeCard } : {})}
        />
      )}
    </ThemeRoot>
  );
}
