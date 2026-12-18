// The partner's page. Three steps: get a session token from your backend,
// init the SDK, show the Gig Zone.
import { init, on, showGigZone } from "/sdk/microgig-sdk.js";

const statusLine = document.getElementById("status");
const log = document.getElementById("log");

function show(text) {
  statusLine.textContent = text;
}

function record(line) {
  log.textContent = `${new Date().toLocaleTimeString()} ${line}\n${log.textContent}`;
}

async function getTokenFromYourBackend() {
  const response = await fetch("/session", { method: "POST" });
  if (!response.ok) throw new Error(`session request failed with ${response.status}`);
  return response.json();
}

async function start() {
  // 1. Your backend calls POST /v1/sdk/sessions with its API secret.
  let session;
  try {
    session = await getTokenFromYourBackend();
  } catch {
    show("Could not get a session. Check the server's terminal.");
    return;
  }

  // 2. Init. It never rejects; a failed result means the zone stays hidden.
  const result = await init({
    placementId: session.placementId,
    environment: session.environment,
    sessionToken: session.sessionToken,
    refreshSessionToken: async () => (await getTokenFromYourBackend()).sessionToken,
    ...(session.gigUiUrl ? { gigUiUrl: session.gigUiUrl } : {}),
    ...(session.apiBaseUrl ? { apiBaseUrl: session.apiBaseUrl } : {}),
  });
  if (!result.ok) {
    show(`init failed: ${result.code}`);
    return;
  }

  on("sdkEvent", (event) => record(`sdkEvent ${event.name}`));
  on("backLockChanged", (event) => record(`backLockChanged locked=${event.locked}`));
  on("redemptionRequested", () => record("redemptionRequested"));
  on("closeRequested", () => record("closeRequested"));

  // 3. Render.
  const zone = showGigZone(document.getElementById("earn"));
  show(zone.isShown ? `Gig Zone shown (${session.environment})` : "Gig Zone not shown");
}

start();
