import { vi } from "vitest";
import type { GigUiScreenProps } from "../types/gig-ui-screen-props.js";

export function fakeController(): { [K in keyof GigUiScreenProps["controller"]]: ReturnType<typeof vi.fn> } {
  return {
    play: vi.fn(async () => {}),
    loadZone: vi.fn(async () => {}),
    videoReady: vi.fn(),
    videoProgress: vi.fn(),
    videoEnded: vi.fn(),
    videoFailed: vi.fn(),
    answer: vi.fn(async () => {}),
    closePlayer: vi.fn(),
  };
}
