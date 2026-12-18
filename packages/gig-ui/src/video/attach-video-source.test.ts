import { expect, it, vi } from "vitest";
import { fakeHls } from "../test/fake-hls.js";
import { fakeVideo } from "../test/fake-video.js";
import { attachVideoSource } from "./attach-video-source.js";

const hlsUrl = "https://cdn.example.com/480.m3u8";
const mp4Url = "https://cdn.example.com/480.mp4";

it("sets an mp4 straight on the video and never loads hls.js", async () => {
  const video = fakeVideo(false);
  const loadHls = vi.fn();
  const detach = await attachVideoSource(video, mp4Url, loadHls, () => {});
  expect(video.src).toBe(mp4Url);
  expect(loadHls).not.toHaveBeenCalled();
  detach();
  expect(video.removed).toEqual(["src"]);
  expect(video.loads).toBe(1);
});

it("plays HLS natively where the browser can", async () => {
  const video = fakeVideo(true);
  const loadHls = vi.fn();
  await attachVideoSource(video, hlsUrl, loadHls, () => {});
  expect(video.src).toBe(hlsUrl);
  expect(loadHls).not.toHaveBeenCalled();
});

it("loads hls.js for HLS elsewhere and destroys it on detach", async () => {
  const video = fakeVideo(false);
  const hls = fakeHls(true);
  const detach = await attachVideoSource(
    video,
    hlsUrl,
    async () => hls.library,
    () => {},
  );
  const instance = hls.instances[0];
  expect(instance?.source).toBe(hlsUrl);
  expect(instance?.media).toBe(video);
  detach();
  expect(instance?.destroyed).toBe(true);
});

it("reports only fatal hls.js errors", async () => {
  const onFatalError = vi.fn();
  const hls = fakeHls(true);
  await attachVideoSource(fakeVideo(false), hlsUrl, async () => hls.library, onFatalError);
  hls.instances[0]?.emitError(false);
  expect(onFatalError).not.toHaveBeenCalled();
  hls.instances[0]?.emitError(true);
  expect(onFatalError).toHaveBeenCalledOnce();
});

it("rejects when neither the browser nor hls.js can play HLS", async () => {
  const hls = fakeHls(false);
  await expect(
    attachVideoSource(
      fakeVideo(false),
      hlsUrl,
      async () => hls.library,
      () => {},
    ),
  ).rejects.toThrow();
});

it("rejects when hls.js fails to load", async () => {
  await expect(
    attachVideoSource(
      fakeVideo(false),
      hlsUrl,
      () => Promise.reject(new Error("offline")),
      () => {},
    ),
  ).rejects.toThrow("offline");
});
