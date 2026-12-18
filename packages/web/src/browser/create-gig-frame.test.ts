import { expect, it } from "vitest";
import { fakeDocument, fakeElement, type FakeElement } from "../test/fake-document.js";
import { createGigFrame } from "./create-gig-frame.js";

const request = { src: "https://gigs.example.com/?shellOrigin=x", title: "Offers", minHeightPx: 320 };

it("puts a locked-down frame in the container", () => {
  const container = fakeElement("div");
  const frame = createGigFrame(fakeDocument, { ...request, container });
  const wrapper = container.children[0];
  const iframe = wrapper?.children[0] as FakeElement;
  expect(iframe.attributes).toEqual({
    src: request.src,
    title: "Offers",
    sandbox: "allow-scripts allow-same-origin",
    allow: "autoplay; fullscreen",
    referrerpolicy: "no-referrer",
  });
  expect(iframe.style.minHeight).toBe("320px");
  expect(wrapper?.children).toHaveLength(1);
  expect(frame.contentWindow).toBe(iframe.contentWindow);
  frame.setHeightPx(540);
  expect(iframe.style.height).toBe("540px");
  frame.remove();
  expect(wrapper?.removed).toBe(true);
});

it("adds a watermark label when asked", () => {
  const container = fakeElement("div");
  createGigFrame(fakeDocument, { ...request, container, watermark: "Sandbox" });
  const label = container.children[0]?.children[1];
  expect(label?.textContent).toBe("Sandbox");
  expect(label?.style.pointerEvents).toBe("none");
});

it("refuses something that is not an element", () => {
  expect(() => createGigFrame(fakeDocument, { ...request, container: "#earn" })).toThrow(TypeError);
});
