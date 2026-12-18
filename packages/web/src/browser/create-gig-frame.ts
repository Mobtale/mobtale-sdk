import type { DocumentLike, ElementLike } from "../types/document-like.js";
import type { FrameLike } from "../types/frame-like.js";
import type { FrameRequest } from "../types/frame-request.js";

// The Gig UI runs in its own origin with scripts only: no top navigation, forms or
// popups, and the host page's address is never sent as the referrer.
export function createGigFrame(document: DocumentLike, request: FrameRequest): FrameLike {
  if (!isElement(request.container)) throw new TypeError("showGigZone needs an element");
  const wrapper = document.createElement("div");
  wrapper.style.position = "relative";
  const frame = document.createElement("iframe");
  frame.setAttribute("src", request.src);
  frame.setAttribute("title", request.title);
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
  frame.setAttribute("allow", "autoplay; fullscreen");
  frame.setAttribute("referrerpolicy", "no-referrer");
  frame.style.border = "0";
  frame.style.display = "block";
  frame.style.width = "100%";
  frame.style.minHeight = `${request.minHeightPx}px`;
  wrapper.appendChild(frame);
  if (request.watermark) wrapper.appendChild(watermark(document, request.watermark));
  request.container.appendChild(wrapper);
  return {
    get contentWindow() {
      return (frame as ElementLike & { contentWindow?: unknown }).contentWindow;
    },
    remove: () => wrapper.remove(),
    setHeightPx: (heightPx) => {
      frame.style.height = `${heightPx}px`;
    },
  };
}

function watermark(document: DocumentLike, text: string): ElementLike {
  const label = document.createElement("span");
  label.textContent = text;
  label.setAttribute("aria-hidden", "true");
  Object.assign(label.style, {
    position: "absolute",
    top: "8px",
    right: "8px",
    padding: "2px 8px",
    borderRadius: "999px",
    background: "rgba(0, 0, 0, 0.6)",
    color: "#FFFFFF",
    font: "600 11px/16px system-ui, sans-serif",
    pointerEvents: "none",
  });
  return label;
}

function isElement(value: unknown): value is ElementLike {
  return typeof value === "object" && value !== null && typeof (value as ElementLike).appendChild === "function";
}
