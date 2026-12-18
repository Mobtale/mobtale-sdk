import { pickRendition } from "../rules/pick-rendition.js";
import type { GigPlayerViewProps } from "../types/gig-player-view-props.js";
import { CompletionView } from "./completion-view.js";
import { PlayerMessage } from "./player-message.js";
import { PollQuestion } from "./poll-question.js";
import { VideoSurface } from "./video-surface.js";

export function GigPlayerView(props: GigPlayerViewProps) {
  const { state, copy, onClose } = props;
  switch (state.kind) {
    case "videoLoading":
    case "playing":
      return (
        <div class="mt-player" aria-busy={state.kind === "videoLoading" ? "true" : "false"}>
          <VideoSurface
            url={pickRendition(state.gig.creative.renditions, props.preferredVideoHeightPx)?.url}
            posterUrl={state.gig.creative.thumbnailUrl}
            label={state.gig.brand.name}
            loadHls={props.loadHls}
            onReady={props.onVideoReady}
            onProgress={props.onVideoProgress}
            onEnded={props.onVideoEnded}
            onFailed={props.onVideoFailed}
          />
          {state.kind === "videoLoading" ? (
            <p class="mt-overlay" role="status">
              {copy.videoLoading}
            </p>
          ) : (
            <div
              class="mt-progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={state.progressPct}
              style={{ transform: `scaleX(${state.progressPct / 100})` }}
            />
          )}
        </div>
      );
    case "videoFailed":
      return (
        <div class="mt-player">
          <p class="mt-body" role="status">
            {copy.videoFailed}
          </p>
          <PollQuestion poll={state.gig.poll} onAnswer={props.onAnswer} />
        </div>
      );
    case "question":
      return (
        <div class="mt-player">
          <PollQuestion poll={state.gig.poll} onAnswer={props.onAnswer} />
        </div>
      );
    case "processing":
      return <PlayerMessage message={{ title: copy.processing }} isBusy />;
    case "completed":
      return (
        <CompletionView
          copy={copy}
          creditName={props.creditName}
          creditsEarned={state.creditsEarned}
          balanceCredits={state.balanceCredits}
          onClose={onClose}
        />
      );
    case "queued":
      return <PlayerMessage message={copy.queued} actionLabel={copy.close} onAction={onClose} />;
    case "rejected":
      return <PlayerMessage message={copy.rejected[state.reason]} actionLabel={copy.close} onAction={onClose} />;
  }
}
