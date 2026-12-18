import { expect, it } from "vitest";
import { defaultLoaderSettings } from "../settings/default-loader-settings.js";
import { frameHeightPx } from "./frame-height-px.js";

const settings = { ...defaultLoaderSettings, frameMinHeightPx: 320, frameMaxHeightPx: 2_000 };

it.each([
  [{ heightPx: 640 }, 640],
  [{ heightPx: 640.2 }, 641],
  [{ heightPx: 100 }, 320],
  [{ heightPx: 50_000 }, 2_000],
  [{ heightPx: 0 }, undefined],
  [{ heightPx: Number.NaN }, undefined],
  [{ heightPx: "640" }, undefined],
  [{}, undefined],
])("%j → %s", (payload, expected) => {
  expect(frameHeightPx(payload, settings)).toBe(expected);
});
