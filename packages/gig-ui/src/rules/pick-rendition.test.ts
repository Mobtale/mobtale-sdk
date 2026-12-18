import { expect, it } from "vitest";
import { pickRendition } from "./pick-rendition.js";

const at = (heightPx: number) => ({ heightPx, url: `https://cdn.example.com/${heightPx}.m3u8` });

it.each([
  [[at(720), at(480), at(360)], 480, 480],
  [[at(720), at(360)], 480, 360],
  [[at(720), at(1080)], 480, 720],
  [[at(240)], 480, 240],
])("%j with %ipx preferred → %ipx", (renditions, preferred, expected) => {
  expect(pickRendition(renditions, preferred)?.heightPx).toBe(expected);
});

it("returns nothing when there are no renditions", () => {
  expect(pickRendition([], 480)).toBeUndefined();
});
