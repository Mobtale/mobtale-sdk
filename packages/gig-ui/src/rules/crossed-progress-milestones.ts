export function crossedProgressMilestones(
  previousPct: number,
  currentPct: number,
  milestonesPct: readonly number[],
): number[] {
  return milestonesPct.filter((milestone) => previousPct < milestone && currentPct >= milestone);
}
