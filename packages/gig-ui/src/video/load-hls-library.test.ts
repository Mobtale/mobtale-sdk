import { expect, it } from "vitest";
import { loadHlsLibrary } from "./load-hls-library.js";

it("loads a library with the parts the player uses", async () => {
  const library = await loadHlsLibrary();
  expect(typeof library.isSupported).toBe("function");
  expect(typeof library.Events.ERROR).toBe("string");
});
