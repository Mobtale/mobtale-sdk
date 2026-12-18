import { GigPlayerView } from "../components/gig-player-view.js";
import { GigZoneView } from "../components/gig-zone-view.js";
import { ThemeRoot } from "../components/theme-root.js";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { defaultGigUiSettings } from "../settings/default-gig-ui-settings.js";
import type { PartnerTheme } from "../types/partner-theme.js";
import { loadHlsLibrary } from "../video/load-hls-library.js";
import { previewPlayerStates, previewZoneStates } from "./preview-states.js";

const ignore = () => {};

// Every screen in every state, for design review. Not part of the hosted UI's entry.
export function PreviewApp({ theme, prefersDark }: { theme: PartnerTheme; prefersDark: boolean }) {
  return (
    <ThemeRoot theme={theme} prefersDark={prefersDark}>
      <main class="mt-preview">
        <h1>Gig Zone</h1>
        {previewZoneStates.map((state, index) => (
          <section key={`zone-${index}`}>
            <h2>{state.kind}</h2>
            <GigZoneView state={state} copy={defaultGigUiCopy} creditName="Coins" onPlay={ignore} onRetry={ignore} />
          </section>
        ))}
        <h1>Gig Player</h1>
        {previewPlayerStates.map((state, index) => (
          <section key={`player-${index}`}>
            <h2>{state.kind === "rejected" ? `rejected: ${state.reason}` : state.kind}</h2>
            <GigPlayerView
              state={state}
              copy={defaultGigUiCopy}
              creditName="Coins"
              preferredVideoHeightPx={defaultGigUiSettings.preferredVideoHeightPx}
              loadHls={loadHlsLibrary}
              onVideoReady={ignore}
              onVideoProgress={ignore}
              onVideoEnded={ignore}
              onVideoFailed={ignore}
              onAnswer={ignore}
              onClose={ignore}
            />
          </section>
        ))}
      </main>
    </ThemeRoot>
  );
}
