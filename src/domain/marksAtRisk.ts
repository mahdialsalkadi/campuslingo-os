import type { FsrsCardRecord, MarksAtRiskResult, TaskDeadline } from "./contracts";

export function computeUrgencyFactor(daysLeft: number): number {
  if (daysLeft <= 0) return 1;
  if (daysLeft <= 2) return 0.95;
  if (daysLeft <= 5) return 0.8;
  if (daysLeft <= 10) return 0.6;
  return 0.35;
}

export function computeMarksAtRisk(
  task: TaskDeadline,
  cards: FsrsCardRecord[],
  nowMs: number = Date.now(),
): MarksAtRiskResult {
  if (task.completed || task.weightPct <= 0) {
    return {
      taskId: task.id,
      weightPct: task.weightPct,
      avgRetrievability: 1,
      daysLeft: 0,
      marksAtRisk: 0,
      severity: "safe",
    };
  }

  const linkedCards = cards.filter((c) => task.linkedSlideIds.includes(c.slideId));
  const avgRetrievability =
    linkedCards.length === 0
      ? 0.25
      : linkedCards.reduce((sum, c) => sum + Math.min(1, Math.max(0, c.retrievability)), 0) /
        linkedCards.length;

  const dueMs = Date.parse(task.dueAt);
  const daysLeft = Number.isNaN(dueMs) ? 7 : Math.max(0, (dueMs - nowMs) / (1000 * 60 * 60 * 24));
  const urgency = computeUrgencyFactor(daysLeft);
  const rawRisk = task.weightPct * (1 - avgRetrievability) * urgency;
  const marksAtRisk = Math.round(Math.min(task.weightPct, Math.max(0, rawRisk)) * 10) / 10;

  const severity: MarksAtRiskResult["severity"] =
    marksAtRisk >= 5 ? "danger" : marksAtRisk >= 2 ? "warning" : "safe";

  return {
    taskId: task.id,
    weightPct: task.weightPct,
    avgRetrievability: Math.round(avgRetrievability * 100) / 100,
    daysLeft: Math.round(daysLeft * 10) / 10,
    marksAtRisk,
    severity,
  };
}
