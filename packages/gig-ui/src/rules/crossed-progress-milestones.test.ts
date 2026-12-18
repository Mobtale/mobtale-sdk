import { expect, it } from "vitest";
import { crossedProgressMilestones } from "./crossed-progress-milestones.js";

const milestones = [25, 50, 75, 100];

it.each([
  [0, 10, []],
  [0, 25, [25]],
  [20, 60, [25, 50]],
  [25, 30, []],
  [80, 100, [100]],
  [0, 100, [25, 50, 75, 100]],
  [60, 40, []],
])("%d → %d crosses %j", (previous, current, expected) => {
  expect(crossedProgressMilestones(previous, current, milestones)).toEqual(expected);
});
