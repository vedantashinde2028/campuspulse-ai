import {
  AnalyticsSnapshot,
  CategoryBreakdown,
  ComplaintTicket,
  DepartmentPerformance,
  LocationHotspot,
  PriorityLevel,
} from '../types/complaint';
import { ALL_CATEGORIES, ALL_DEPARTMENTS } from './routingEngine';
import { evaluateTicketSla } from './slaEngine';

const PRIORITY_LEVELS: PriorityLevel[] = ['Critical', 'High', 'Medium', 'Low'];

export function computeAnalytics(
  tickets: ComplaintTicket[],
  nowMs = Date.now()
): AnalyticsSnapshot {
  const total = tickets.length;
  const pending = tickets.filter((t) => t.status === 'Pending').length;
  const inProgress = tickets.filter((t) => t.status === 'In Progress').length;
  const resolvedTickets = tickets.filter((t) => t.status === 'Resolved');
  const resolved = resolvedTickets.length;

  const criticalCount = tickets.filter((t) => t.priorityLevel === 'Critical').length;
  const highCount = tickets.filter((t) => t.priorityLevel === 'High').length;
  const criticalAndHighCount = criticalCount + highCount;

  const overdueCount = tickets.filter((t) => {
    if (t.status === 'Resolved') return false;
    return evaluateTicketSla(t, nowMs).isBreached;
  }).length;

  const resolvedDurations = resolvedTickets
    .map((t) => {
      if (!t.resolvedAt) return null;
      const start = new Date(t.createdAt).getTime();
      const end = new Date(t.resolvedAt).getTime();
      if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
      return (end - start) / 3600000;
    })
    .filter((v): v is number => v !== null);

  const avgResolutionHours =
    resolvedDurations.length > 0
      ? Number(
          (
            resolvedDurations.reduce((sum, h) => sum + h, 0) / resolvedDurations.length
          ).toFixed(1)
        )
      : null;

  const slaMetCount = resolvedTickets.filter(
    (t) => !evaluateTicketSla(t, nowMs).isBreached
  ).length;
  const overallSlaComplianceRate =
    resolvedTickets.length > 0
      ? Math.round((slaMetCount / resolvedTickets.length) * 100)
      : null;

  const byDepartment: DepartmentPerformance[] = ALL_DEPARTMENTS.map((department) => {
    const deptTickets = tickets.filter((t) => t.assignedDepartment === department);
    const deptResolved = deptTickets.filter((t) => t.status === 'Resolved');
    const deptDurations = deptResolved
      .map((t) => {
        if (!t.resolvedAt) return null;
        const start = new Date(t.createdAt).getTime();
        const end = new Date(t.resolvedAt).getTime();
        return !Number.isNaN(start) && !Number.isNaN(end) && end >= start
          ? (end - start) / 3600000
          : null;
      })
      .filter((v): v is number => v !== null);

    const deptSlaMet = deptResolved.filter(
      (t) => !evaluateTicketSla(t, nowMs).isBreached
    ).length;

    const overdueOpen = deptTickets.filter(
      (t) => t.status !== 'Resolved' && evaluateTicketSla(t, nowMs).isBreached
    ).length;

    return {
      department,
      total: deptTickets.length,
      pending: deptTickets.filter((t) => t.status === 'Pending').length,
      inProgress: deptTickets.filter((t) => t.status === 'In Progress').length,
      resolved: deptResolved.length,
      overdueOpen,
      avgResolutionHours:
        deptDurations.length > 0
          ? Number(
              (
                deptDurations.reduce((s, h) => s + h, 0) / deptDurations.length
              ).toFixed(1)
            )
          : null,
      slaComplianceRate:
        deptResolved.length > 0
          ? Math.round((deptSlaMet / deptResolved.length) * 100)
          : null,
    };
  });

  const byCategory: CategoryBreakdown[] = ALL_CATEGORIES.map((category) => {
    const catTickets = tickets.filter((t) => t.category === category);
    return {
      category,
      count: catTickets.length,
      criticalOrHigh: catTickets.filter(
        (t) => t.priorityLevel === 'Critical' || t.priorityLevel === 'High'
      ).length,
    };
  });

  const byPriority = PRIORITY_LEVELS.map((level) => ({
    level,
    count: tickets.filter((t) => t.priorityLevel === level).length,
  }));

  const locationMap = new Map<string, LocationHotspot>();
  for (const ticket of tickets) {
    const existing = locationMap.get(ticket.location);
    if (!existing) {
      locationMap.set(ticket.location, {
        location: ticket.location,
        total: 1,
        unresolved: ticket.status !== 'Resolved' ? 1 : 0,
        highestScore: ticket.priorityScore,
      });
    } else {
      existing.total += 1;
      if (ticket.status !== 'Resolved') existing.unresolved += 1;
      if (ticket.priorityScore > existing.highestScore) {
        existing.highestScore = ticket.priorityScore;
      }
    }
  }

  const hotspots = Array.from(locationMap.values())
    .sort((a, b) => b.unresolved - a.unresolved || b.total - a.total || b.highestScore - a.highestScore)
    .slice(0, 5);

  return {
    total,
    pending,
    inProgress,
    resolved,
    criticalCount,
    highCount,
    criticalAndHighCount,
    overdueCount,
    avgResolutionHours,
    overallSlaComplianceRate,
    byDepartment,
    byCategory,
    byPriority,
    hotspots,
  };
}
