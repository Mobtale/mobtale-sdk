import { render } from "preact";
import "../styles/gig-ui.css";
import { ThemeRoot } from "../components/theme-root.js";
import { GigUiApp } from "../components/gig-ui-app.js";
import { ZoneMessage } from "../components/zone-message.js";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { resolveGigUiSettings } from "../settings/resolve-gig-ui-settings.js";
import { FrameHeightReporter } from "../shell/frame-height-reporter.js";
import { isFromShell } from "../shell/is-from-shell.js";
import { readForeground } from "../shell/read-foreground.js";
import { readOnline } from "../shell/read-online.js";
import { readShellOrigin } from "../shell/read-shell-origin.js";
import { ShellBridge } from "../shell/shell-bridge.js";
import { loadHlsLibrary } from "../video/load-hls-library.js";
import { resolveApiBaseUrls } from "./resolve-api-base-urls.js";
import { startGigUi } from "./start-gig-ui.js";
import { VisibilityWatcher } from "./visibility-watcher.js";

// The hosted UI runs inside the partner's iframe or web view and talks only to the
// window that embeds it, at the origin the loader put in the frame URL.
const root = document.getElementById("app");
const shellOrigin = readShellOrigin(window.location.search);
const settings = resolveGigUiSettings();
const copy = defaultGigUiCopy;
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

if (root && shellOrigin && window.parent !== window) {
  const shell = new ShellBridge({
    post: (message) => window.parent.postMessage(message, shellOrigin),
    timeoutMs: settings.bridgeTimeoutMs,
  });
  window.addEventListener("message", (event) => {
    if (isFromShell(event, window.parent, shellOrigin)) shell.receive(event.data);
  });
  // The page's own height follows its content, so the frame can grow and shrink with it.
  // A shell that can't resize its frame answers with an error, which changes nothing here.
  if (typeof ResizeObserver === "function") {
    new FrameHeightReporter(
      (callback) => new ResizeObserver(callback),
      () => document.documentElement.getBoundingClientRect().height,
      (heightPx) => void shell.request("setFrameHeight", { heightPx }).catch(() => undefined),
    ).observe(root);
  }

  startGigUi({
    shell,
    settings,
    copy,
    apiBaseUrls: resolveApiBaseUrls({
      sandbox: import.meta.env.VITE_MOBTALE_SANDBOX_API_URL,
      live: import.meta.env.VITE_MOBTALE_LIVE_API_URL,
    }),
    sdkVersion: __MOBTALE_SDK_VERSION__,
  })
    .then(({ controller, events, theme, creditName }) => {
      const watcher = new VisibilityWatcher(
        (callback, options) => new IntersectionObserver(callback, options),
        settings.impressionVisibleRatio,
        (deliveryId, visible) => controller.setGigVisible(deliveryId, visible),
      );
      const setForeground = (foreground: boolean) => {
        controller.setForeground(foreground);
        if (!foreground) void events.flush();
      };
      // A hidden page may be closed without another event, so its events go out
      // as requests that outlive it.
      const leavePage = () => {
        controller.setForeground(false);
        void events.flushOnExit();
      };
      shell.on("networkChanged", (payload) => {
        const online = readOnline(payload);
        if (online !== undefined) controller.setOnline(online);
      });
      shell.on("lifecycle", (payload) => {
        const foreground = readForeground(payload);
        if (foreground !== undefined) setForeground(foreground);
      });
      document.addEventListener("visibilitychange", () =>
        document.visibilityState === "visible" ? setForeground(true) : leavePage(),
      );
      window.addEventListener("pagehide", () => void events.flushOnExit());
      render(
        <GigUiApp
          controller={controller}
          copy={copy}
          creditName={creditName}
          theme={theme}
          prefersDark={prefersDark}
          preferredVideoHeightPx={settings.preferredVideoHeightPx}
          loadHls={loadHlsLibrary}
          observeCard={(deliveryId, element) => watcher.watch(deliveryId, element)}
        />,
        root,
      );
      void controller.open();
    })
    .catch(() => {
      render(
        <ThemeRoot theme={{ mode: "system" }} prefersDark={prefersDark}>
          <ZoneMessage message={copy.zoneError} />
        </ThemeRoot>,
        root,
      );
    });
}
