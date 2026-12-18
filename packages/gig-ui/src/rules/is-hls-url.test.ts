import { expect, it } from "vitest";
import { isHlsUrl } from "./is-hls-url.js";

it.each([
  ["https://cdn.example.com/v/480.m3u8", true],
  ["https://cdn.example.com/v/480.M3U8?token=x", true],
  ["https://cdn.example.com/v/480.mp4", false],
  ["https://cdn.example.com/v.mp4?f=.m3u8", false],
  ["not a url", false],
])("%s → %s", (url, expected) => {
  expect(isHlsUrl(url)).toBe(expected);
});
