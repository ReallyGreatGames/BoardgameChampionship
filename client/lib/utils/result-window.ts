import type { Schedule } from "@/lib/models/schedule";

type ScheduleSlot = Pick<Schedule, "gameId" | "sortIndex" | "isActive" | "isFinished">;

export function gameAcceptsResults(
  schedule: readonly ScheduleSlot[],
  gameId: string | null | undefined,
): boolean {
  if (!gameId) {
    return false;
  }
  const active = schedule.find((item) => item.isActive);
  return schedule.some(
    (item) =>
      item.gameId === gameId &&
      (item.isActive === true ||
        item.isFinished === true ||
        (active !== undefined && item.sortIndex < active.sortIndex)),
  );
}
