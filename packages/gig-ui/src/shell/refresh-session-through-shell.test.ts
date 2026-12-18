import { expect, it } from "vitest";
import { fakeShell } from "../test/fake-shell.js";
import { refreshSessionThroughShell } from "./refresh-session-through-shell.js";

it("asks the shell for a fresh token with the refresh timeout", async () => {
  const shell = fakeShell();
  const timeouts: (number | undefined)[] = [];
  shell.request = async (name, payload = {}, timeoutMs) => {
    shell.calls.push({ name, payload });
    timeouts.push(timeoutMs);
    return { sessionToken: "sdk_new" };
  };
  await expect(refreshSessionThroughShell(shell, 15_000)).resolves.toBe("sdk_new");
  expect(shell.callsNamed("refreshSession")).toEqual([{}]);
  expect(timeouts).toEqual([15_000]);
});

it("rejects when the shell answers without a token", async () => {
  await expect(refreshSessionThroughShell(fakeShell(), 15_000)).rejects.toThrow();
});

it("rejects when the shell refuses", async () => {
  const shell = fakeShell();
  shell.failing.add("refreshSession");
  await expect(refreshSessionThroughShell(shell, 15_000)).rejects.toThrow();
});
