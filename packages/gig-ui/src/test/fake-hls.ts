import type { HlsInstance, HlsLibrary } from "../types/hls-library.js";

export type FakeHls = {
  library: HlsLibrary;
  instances: FakeHlsInstance[];
};

export type FakeHlsInstance = HlsInstance & {
  source?: string;
  media?: HTMLMediaElement;
  destroyed: boolean;
  emitError(fatal: boolean): void;
};

export function fakeHls(supported: boolean): FakeHls {
  const instances: FakeHlsInstance[] = [];
  class Hls {
    static isSupported = () => supported;
    static Events = { ERROR: "hlsError" };
    source?: string;
    media?: HTMLMediaElement;
    destroyed = false;
    private listeners: Array<(event: string, data: { fatal?: boolean }) => void> = [];
    constructor() {
      instances.push(this as unknown as FakeHlsInstance);
    }
    loadSource(url: string) {
      this.source = url;
    }
    attachMedia(media: HTMLMediaElement) {
      this.media = media;
    }
    on(_event: string, listener: (event: string, data: { fatal?: boolean }) => void) {
      this.listeners.push(listener);
    }
    destroy() {
      this.destroyed = true;
    }
    emitError(fatal: boolean) {
      for (const listener of this.listeners) listener("hlsError", { fatal });
    }
  }
  return { library: Hls as unknown as HlsLibrary, instances };
}
