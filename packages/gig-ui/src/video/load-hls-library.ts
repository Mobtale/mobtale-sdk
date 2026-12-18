import type { HlsLibrary } from "../types/hls-library.js";

// A dynamic import keeps hls.js out of the first load; browsers with native HLS never fetch it.
// The light build drops subtitles, alternate audio and DRM, which a Video Poll does not use.
export async function loadHlsLibrary(): Promise<HlsLibrary> {
  const module = await import("hls.js/light");
  return module.default as unknown as HlsLibrary;
}
