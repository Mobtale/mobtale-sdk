import { expect, it } from "vitest";
import { fakeShell } from "../test/fake-shell.js";
import { readPartnerLookFromShell } from "./read-partner-look-from-shell.js";

const config = { credit: { name: "Coins" }, theme: { mode: "dark" } };

it("uses the config the shell sends, with the config timeout", async () => {
  const shell = fakeShell();
  const timeouts: (number | undefined)[] = [];
  shell.request = async (name, payload = {}, timeoutMs) => {
    shell.calls.push({ name, payload });
    timeouts.push(timeoutMs);
    return { config };
  };
  expect(await readPartnerLookFromShell(shell, 10_000)).toEqual({ theme: { mode: "dark" }, creditName: "Coins" });
  expect(timeouts).toEqual([10_000]);
});

it("gives nothing when the shell refuses or sends no config", async () => {
  const refusing = fakeShell();
  refusing.failing.add("getConfig");
  expect(await readPartnerLookFromShell(refusing, 10_000)).toBeUndefined();
  expect(await readPartnerLookFromShell(fakeShell(), 10_000)).toBeUndefined();
});
