import type { VNode } from "preact";
import { expect, it, vi } from "vitest";
import { fakeHls } from "../test/fake-hls.js";
import { fakeVideo } from "../test/fake-video.js";
import type { VideoSurfaceProps } from "../types/video-surface-props.js";
import { VideoSurface } from "./video-surface.js";

type Mounted = {
  surface: VideoSurface;
  video: ReturnType<typeof fakeVideo> & { controls?: boolean };
  props: VideoSurfaceProps;
};

function mount(overrides: Partial<VideoSurfaceProps> = {}, video = fakeVideo(false)): Mounted {
  const props: VideoSurfaceProps = {
    url: "https://cdn.example.com/480.mp4",
    posterUrl: "https://cdn.example.com/t.jpg",
    label: "Brand",
    loadHls: async () => fakeHls(true).library,
    onReady: vi.fn(),
    onProgress: vi.fn(),
    onEnded: vi.fn(),
    onFailed: vi.fn(),
    ...overrides,
  };
  const surface = new VideoSurface(props);
  surface.props = props;
  const element = surface.render() as unknown as { ref: (video: unknown) => void };
  element.ref(video);
  surface.componentDidMount();
  return { surface, video, props };
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

it("attaches the source and plays", async () => {
  const play = vi.fn(() => Promise.resolve());
  const video = Object.assign(fakeVideo(false), { play });
  const { props } = mount({}, video);
  await settled();
  expect(video.src).toBe("https://cdn.example.com/480.mp4");
  expect(play).toHaveBeenCalledOnce();
  expect(props.onFailed).not.toHaveBeenCalled();
});

it("shows the native controls when autoplay is refused", async () => {
  const video = Object.assign(fakeVideo(false), { play: () => Promise.reject(new Error("NotAllowedError")) });
  const mounted = mount({}, video);
  await settled();
  expect(mounted.video.controls).toBe(true);
  expect(mounted.props.onFailed).not.toHaveBeenCalled();
});

it("fails when there is no rendition", async () => {
  const { props } = mount({ url: undefined });
  await settled();
  expect(props.onFailed).toHaveBeenCalledOnce();
});

it("fails when HLS cannot play here", async () => {
  const { props } = mount({ url: "https://cdn.example.com/480.m3u8", loadHls: async () => fakeHls(false).library });
  await settled();
  expect(props.onFailed).toHaveBeenCalledOnce();
});

it("detaches the source on unmount", async () => {
  const hls = fakeHls(true);
  const { surface } = mount({ url: "https://cdn.example.com/480.m3u8", loadHls: async () => hls.library });
  await settled();
  surface.componentWillUnmount();
  expect(hls.instances[0]?.destroyed).toBe(true);
});

it("only re-renders for a new url, so progress never reloads the video", () => {
  const { surface, props } = mount();
  expect(surface.shouldComponentUpdate({ ...props, onProgress: vi.fn() })).toBe(false);
  expect(surface.shouldComponentUpdate({ ...props, url: "https://cdn.example.com/360.mp4" })).toBe(true);
});

it("turns media events into player callbacks", () => {
  const { surface, props } = mount();
  const element = surface.render() as VNode<Record<string, (event?: unknown) => void>>;
  element.props["onCanPlay"]?.();
  element.props["onTimeUpdate"]?.({ currentTarget: { currentTime: 7.5, duration: 15 } });
  element.props["onEnded"]?.();
  element.props["onError"]?.();
  expect(props.onReady).toHaveBeenCalledOnce();
  expect(props.onProgress).toHaveBeenCalledWith(50);
  expect(props.onEnded).toHaveBeenCalledOnce();
  expect(props.onFailed).toHaveBeenCalledOnce();
});
