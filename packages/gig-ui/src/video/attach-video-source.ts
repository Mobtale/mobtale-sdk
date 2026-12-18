import { isHlsUrl } from "../rules/is-hls-url.js";
import type { HlsLibrary } from "../types/hls-library.js";
import type { VideoElement } from "../types/video-element.js";
import { hlsMimeType } from "./hls-mime-type.js";

// Resolves with a function that detaches the source; rejects when the video cannot play here.
export async function attachVideoSource(
  video: VideoElement,
  url: string,
  loadHls: () => Promise<HlsLibrary>,
  onFatalError: () => void,
): Promise<() => void> {
  if (!isHlsUrl(url) || video.canPlayType(hlsMimeType) !== "") {
    video.src = url;
    return () => {
      video.removeAttribute("src");
      video.load();
    };
  }
  const Hls = await loadHls();
  if (!Hls.isSupported()) throw new Error("hls is not supported in this browser");
  const hls = new Hls({ capLevelToPlayerSize: true });
  hls.on(Hls.Events.ERROR, (_event, data) => {
    if (data.fatal) onFatalError();
  });
  hls.loadSource(url);
  hls.attachMedia(video as HTMLMediaElement);
  return () => hls.destroy();
}
