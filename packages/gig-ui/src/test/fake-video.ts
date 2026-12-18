import type { VideoElement } from "../types/video-element.js";

export function fakeVideo(nativeHls: boolean): VideoElement & { removed: string[]; loads: number } {
  const video = {
    src: "",
    removed: [] as string[],
    loads: 0,
    canPlayType: (type: string) => (nativeHls && type === "application/vnd.apple.mpegurl" ? "maybe" : ""),
    removeAttribute(name: string) {
      video.removed.push(name);
      video.src = "";
    },
    load() {
      video.loads += 1;
    },
    play: () => Promise.resolve(),
  };
  return video as unknown as VideoElement & { removed: string[]; loads: number };
}
