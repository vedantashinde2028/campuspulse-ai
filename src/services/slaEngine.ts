import { ComplaintTicket, PriorityLevel, SlaEvaluation, SlaHealth } from '../types/complaint';

export const SLA_HOURS_BY_PRIORITY: Record<PriorityLevel, number> = {
  Critical: 4,
  High: 24,
  Medium: 72,
  Low: 168,
};

export function getSlaTargetHours(priority: PriorityLevel): number {
  return SLA_HOURS_BY_PRIORITY[priority];
}

export function computeSlaDeadline(createdAtIso: string, priority: PriorityLevel): string {
  const createdMs = new Date(createdAtIso).getTime();
  const safeMs = Number.isNaN(createdMs) ? Date.now() : createdMs;
  const targetHours = getSlaTargetHours(priority);
  return new Date(safeMs + targetHours * 3600 * 1000).toISOString();
}

export function evaluateTicketSla(
  ticket: Pick<ComplaintTicket, 'priorityLevel' | 'slaTargetHours' | 'slaDeadlineAt' | 'createdAt' | 'resolvedAt' | 'status'>,
  nowMs = Date.now()
): SlaEvaluation {
  const targetHours = ticket.slaTargetHours || getSlaTargetHours(ticket.priorityLevel);
  const createdMs = new Date(ticket.createdAt).getTime();
  const deadlineMs = new Date(ticket.slaDeadlineAt).getTime();
  const safeCreatedMs = Number.isNaN(createdMs) ? nowMs : createdMs;
  const safeDeadlineMs = Number.isNaN(deadlineMs)
    ? safeCreatedMs + targetHours * 3600 * 1000
    : deadlineMs;

  if (ticket.status === 'Resolved' && ticket.resolvedAt) {
    const resolvedMs = new Date(ticket.resolvedAt).getTime();
    const elapsedHours = Math.max(0, (resolvedMs - safeCreatedMs) / 3600000);
    const isBreached = resolvedMs > safeDeadlineMs;
    const health: SlaHealth = isBreached ? 'Resolved Late' : 'Met';
    const label = isBreached
      ? `Resolved ${(Math.max(0.1, (resolvedMs - safeDeadlineMs) / 3600000)).toFixed(1)}h past SLA`
      : `Met SLA (${elapsedHours.toFixed(1)}h / ${targetHours}h)`;
    return {
      targetHours,
      deadlineAt: new Date(safeDeadlineMs).toISOString(),
      elapsedHours,
      remainingHours: (safeDeadlineMs - resolvedMs) / 3600000,
      isBreached,
      health,
      label,
    };
  }

  const elapsedHours = Math.max(0, (nowMs - safeCreatedMs) / 3600000);
  const remainingHours = (safeDeadlineMs - nowMs) / 3600000;
  const isBreached = remainingHours < 0;

  if (isBreached) {
    const overdueHours = Math.abs(remainingHours);
    return {
      targetHours,
      deadlineAt: new Date(safeDeadlineMs).toISOString(),
      elapsedHours,
      remainingHours,
      isBreached: true,
      health: 'Breached',
      label: `Overdue by ${overdueHours < 1 ? `${Math.max(1, Math.round(overdueHours * 60))}m` : `${overdueHours.toFixed(1)}h`}`,
    };
  }

  const atRiskThreshold = targetHours * 0.25;
  const health: SlaHealth = remainingHours <= atRiskThreshold ? 'At Risk' : 'On Track';
  const label =
    remainingHours < 1
      ? `${Math.max(1, Math.round(remainingHours * 60))}m left`
      : `${remainingHours.toFixed(1)}h left`;

  return {
    targetHours,
    deadlineAt: new Date(safeDeadlineMs).toISOString(),
    elapsedHours,
    remainingHours,
    isBreached: false,
    health,
    label,
  };
}
