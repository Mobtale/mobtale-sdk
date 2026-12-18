import { expect, it, vi } from "vitest";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { buttonsOf } from "../test/buttons-of.js";
import { findAll } from "../test/find-all.js";
import { testEngagement, testGig } from "../test/fixtures.js";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import type { GigPlayerState } from "../types/gig-player-state.js";
import type { GigPlayerViewProps } from "../types/gig-player-view-props.js";
import { GigPlayerView } from "./gig-player-view.js";
import { VideoSurface } from "./video-surface.js";

const gig = {
  ...testGig,
  creative: {
    ...testGig.creative,
    renditions: [
      { heightPx: 720, url: "https://cdn.example.com/720.m3u8" },
      { heightPx: 480, url: "https://cdn.example.com/480.m3u8" },
    ],
  },
};

function props(state: GigPlayerState): GigPlayerViewProps {
  return {
    state,
    copy: defaultGigUiCopy,
    creditName: "Coins",
    preferredVideoHeightPx: 480,
    loadHls: () => Promise.reject(new Error("unused")),
    onVideoReady: vi.fn(),
    onVideoProgress: vi.fn(),
    onVideoEnded: vi.fn(),
    onVideoFailed: vi.fn(),
    onAnswer: vi.fn(),
    onClose: vi.fn(),
  };
}

const videoOf = (state: GigPlayerState) =>
  findAll(renderTree(<GigPlayerView {...props(state)} />), (element) => element.type === VideoSurface)[0];

it("loads the 480p rendition with the thumbnail as poster while the video loads", () => {
  const nodes = renderTree(<GigPlayerView {...props({ kind: "videoLoading", gig })} />);
  expect(textOf(nodes)).toBe("Loading video");
  expect(videoOf({ kind: "videoLoading", gig })?.props).toMatchObject({
    url: "https://cdn.example.com/480.m3u8",
    posterUrl: gig.creative.thumbnailUrl,
  });
});

it("shows progress while playing", () => {
  const nodes = renderTree(<GigPlayerView {...props({ kind: "playing", gig, progressPct: 50 })} />);
  const [bar] = findAll(nodes, (element) => element.props["role"] === "progressbar");
  expect(bar?.props["aria-valuenow"]).toBe(50);
  expect(videoOf({ kind: "playing", gig, progressPct: 50 })).toBeDefined();
});

it("still asks the question when the video failed", () => {
  const view = props({ kind: "videoFailed", gig });
  const nodes = renderTree(<GigPlayerView {...view} />);
  expect(textOf(nodes)).toBe("The video didn't load. You can still answer the question. Would you try it? Yes No");
  buttonsOf(nodes)[0]?.press();
  expect(view.onAnswer).toHaveBeenCalledWith("opt_yes");
});

it("asks the question after the video", () => {
  const view = props({ kind: "question", gig, engagement: testEngagement });
  const nodes = renderTree(<GigPlayerView {...view} />);
  expect(textOf(nodes)).toBe("Would you try it? Yes No");
  expect(videoOf(view.state)).toBeUndefined();
});

it("shows that the answer is being checked, with nothing to press", () => {
  const nodes = renderTree(
    <GigPlayerView
      {...props({
        kind: "processing",
        gig,
        engagement: testEngagement,
        answerOptionId: "opt_yes",
        idempotencyKey: "idem_1",
      })}
    />,
  );
  expect(textOf(nodes)).toBe("Checking your answer");
  expect(buttonsOf(nodes)).toHaveLength(0);
});

it("celebrates a verified completion", () => {
  const view = props({ kind: "completed", gig, creditsEarned: 5, balanceCredits: 40 });
  const nodes = renderTree(<GigPlayerView {...view} />);
  expect(textOf(nodes)).toBe("You earned 5 Coins Your balance: 40 Coins Close");
  buttonsOf(nodes)[0]?.press();
  expect(view.onClose).toHaveBeenCalledOnce();
});

it("says a queued answer goes when back online", () => {
  expect(textOf(renderTree(<GigPlayerView {...props({ kind: "queued", gig })} />))).toBe(
    "Answer saved We'll send it when you're back online. Close",
  );
});

it.each([
  ["fraud", "Credits couldn't be applied Close"],
  ["expired", "This offer has ended Try another one. Close"],
  ["dailyCap", "You've reached today's limit More offers tomorrow. Close"],
  ["unavailable", "Something went wrong Try another offer. Close"],
] as const)("explains a %s rejection in plain words", (reason, text) => {
  expect(textOf(renderTree(<GigPlayerView {...props({ kind: "rejected", gig, reason })} />))).toBe(text);
});
