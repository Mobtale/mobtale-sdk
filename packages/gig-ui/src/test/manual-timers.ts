import type { TimerHandle } from "../types/timer-handle.js";

export type ManualTimers = {
  setTimer: (run: () => void, delayMs: number) => TimerHandle;
  clearTimer: (handle: TimerHandle) => void;
  pendingDelaysMs: () => number[];
  fireAll: () => void;
};

export function manualTimers(): ManualTimers {
  const timers = new Map<number, { run: () => void; delayMs: number }>();
  let nextId = 1;
  return {
    setTimer: (run, delayMs) => {
      const id = nextId++;
      timers.set(id, { run, delayMs });
      return id;
    },
    clearTimer: (handle) => {
      timers.delete(handle as number);
    },
    pendingDelaysMs: () => [...timers.values()].map((timer) => timer.delayMs),
    fireAll: () => {
      const due = [...timers.values()];
      timers.clear();
      for (const timer of due) timer.run();
    },
  };
}
