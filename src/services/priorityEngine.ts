import {
  ComplaintTicket,
  IssueCategory,
  PerceivedSeverity,
  PriorityAssessment,
  PriorityFactor,
  PriorityLevel,
} from '../types/complaint';
import { extractBuildingPrefix, normalizeLocation } from '../utils/formatters';

const CATEGORY_BASE_SCORE: Record<IssueCategory, number> = {
  'Security / Safety': 24,
  'Electrical / Fan / Lighting': 22,
  'Water / Plumbing': 17,
  'Cleanliness / Washroom': 15,
  'Wi-Fi / Internet': 12,
  'Furniture / Classroom': 9,
};

const SEVERITY_SCORE: Record<PerceivedSeverity, number> = {
  Emergency: 22,
  High: 16,
  Medium: 12,
  Low: 4,
};

interface KeywordRule {
  term: string;
  weight: number;
  isCriticalSafety: boolean;
  pattern?: RegExp;
}

const HAZARD_KEYWORD_RULES: KeywordRule[] = [
  {
    term: 'exposed wire',
    weight: 14,
    isCriticalSafety: true,
    pattern: /exposed\s+(?:\w+\s+){0,2}wires?/i,
  },
  { term: 'live wire', weight: 14, isCriticalSafety: true },
  { term: 'short circuit', weight: 14, isCriticalSafety: true },
  { term: 'electrocution', weight: 15, isCriticalSafety: true },
  { term: 'fire', weight: 15, isCriticalSafety: true },
  { term: 'smoke', weight: 13, isCriticalSafety: true },
  { term: 'gas leak', weight: 15, isCriticalSafety: true },
  { term: 'spark', weight: 12, isCriticalSafety: true },
  { term: 'electric shock', weight: 14, isCriticalSafety: true },
  { term: 'shock', weight: 10, isCriticalSafety: true },
  { term: 'collapsed', weight: 14, isCriticalSafety: true },
  { term: 'broken glass', weight: 12, isCriticalSafety: true },
  { term: 'shattered', weight: 11, isCriticalSafety: true },
  { term: 'locked exit', weight: 13, isCriticalSafety: true },
  { term: 'intruder', weight: 14, isCriticalSafety: true },
  { term: 'flooding', weight: 9, isCriticalSafety: false },
  { term: 'sewage', weight: 9, isCriticalSafety: false },
  { term: 'overflow', weight: 7, isCriticalSafety: false },
  { term: 'leakage', weight: 7, isCriticalSafety: false },
  { term: 'no water', weight: 7, isCriticalSafety: false },
  { term: 'drinking water', weight: 7, isCriticalSafety: false },
  { term: 'slippery', weight: 6, isCriticalSafety: false },
  { term: 'dark corridor', weight: 7, isCriticalSafety: false },
  { term: 'cctv', weight: 7, isCriticalSafety: false },
  { term: 'broken lock', weight: 8, isCriticalSafety: false },
  { term: 'outage', weight: 6, isCriticalSafety: false },
];

export function scoreToPriorityLevel(score: number): PriorityLevel {
  if (score >= 80) return 'Critical';
  if (score >= 55) return 'High';
  if (score >= 30) return 'Medium';
  return 'Low';
}

export function countLocationRecurrence(
  location: string,
  category: IssueCategory,
  existingTickets: ComplaintTicket[],
  excludeTicketId?: string
): number {
  const targetNorm = normalizeLocation(location);
  const targetBuilding = extractBuildingPrefix(location);
  if (!targetNorm) return 0;

  return existingTickets.filter((ticket) => {
    if (excludeTicketId && ticket.id === excludeTicketId) return false;
    const norm = normalizeLocation(ticket.location);
    const building = extractBuildingPrefix(ticket.location);
    const samePlace = norm === targetNorm || (building.length >= 4 && building === targetBuilding);
    return samePlace && ticket.category === category;
  }).length;
}

export interface PriorityInput {
  category: IssueCategory;
  perceivedSeverity: PerceivedSeverity;
  title: string;
  description: string;
  location: string;
  affectedStudents: number;
  createdAtIso?: string;
  status?: 'Pending' | 'In Progress' | 'Resolved';
  existingTickets?: ComplaintTicket[];
  excludeTicketId?: string;
  nowMs?: number;
}

export function calculatePriority(input: PriorityInput): PriorityAssessment {
  const factors: PriorityFactor[] = [];
  const nowMs = input.nowMs ?? Date.now();

  // 1. Category base risk (max 24)
  const categoryPts = CATEGORY_BASE_SCORE[input.category] ?? 10;
  factors.push({
    key: 'category',
    label: 'Issue Category Risk',
    points: categoryPts,
    maxPoints: 24,
    reason: `${input.category} carries a base operational weight of ${categoryPts}/24.`,
  });

  // 2. Perceived severity (max 22)
  const severityPts = SEVERITY_SCORE[input.perceivedSeverity] ?? 10;
  factors.push({
    key: 'severity',
    label: 'Reported Severity',
    points: severityPts,
    maxPoints: 22,
    reason: `Reporter marked severity as "${input.perceivedSeverity}" (+${severityPts}).`,
  });

  // 3. Safety & urgency keywords (max 28)
  const text = `${input.title} ${input.description}`.toLowerCase();
  const matchedRules = HAZARD_KEYWORD_RULES.filter((rule) =>
    rule.pattern ? rule.pattern.test(text) : text.includes(rule.term)
  );
  const matchedKeywords = matchedRules.map((r) => r.term);
  const rawKeywordPts = matchedRules.reduce((sum, r) => sum + r.weight, 0);
  const hazardPts = Math.min(28, rawKeywordPts);
  const hasCriticalSafetyMatch = matchedRules.some((r) => r.isCriticalSafety);

  factors.push({
    key: 'hazards',
    label: 'Safety & Hazard Signals',
    points: hazardPts,
    maxPoints: 28,
    reason:
      matchedKeywords.length > 0
        ? `Detected hazard indicators: ${matchedKeywords.slice(0, 4).join(', ')} (+${hazardPts}).`
        : 'No high-risk safety or hazard keywords detected (+0).',
  });

  // 4. Affected students count (max 13)
  const count = Math.max(1, Math.round(input.affectedStudents || 1));
  let affectedPts = 2;
  if (count >= 51) affectedPts = 13;
  else if (count >= 11) affectedPts = 10;
  else if (count >= 2) affectedPts = 6;

  factors.push({
    key: 'affected',
    label: 'Affected Campus Population',
    points: affectedPts,
    maxPoints: 13,
    reason: `Impacts ~${count} student${count === 1 ? '' : 's'} (+${affectedPts}).`,
  });

  // 5. Location recurrence (max 7)
  const recurrenceCount = countLocationRecurrence(
    input.location,
    input.category,
    input.existingTickets ?? [],
    input.excludeTicketId
  );
  const recurrencePts = recurrenceCount >= 2 ? 7 : recurrenceCount === 1 ? 4 : 0;

  factors.push({
    key: 'recurrence',
    label: 'Location Recurrence',
    points: recurrencePts,
    maxPoints: 7,
    reason:
      recurrenceCount > 0
        ? `${recurrenceCount} related ${input.category} ticket${recurrenceCount === 1 ? '' : 's'} logged at this location (+${recurrencePts}).`
        : 'First reported issue of this type at this location (+0).',
  });

  // 6. Unresolved age / time decay (max 10)
  let agePts = 0;
  let ageReason = 'Newly reported ticket (+0).';
  if (input.createdAtIso && input.status !== 'Resolved') {
    const createdMs = new Date(input.createdAtIso).getTime();
    if (!Number.isNaN(createdMs)) {
      const hoursUnresolved = Math.max(0, (nowMs - createdMs) / 3600000);
      if (hoursUnresolved >= 72) {
        agePts = 10;
        ageReason = `Unresolved for ${Math.round(hoursUnresolved)}h (>72h escalation +10).`;
      } else if (hoursUnresolved >= 24) {
        agePts = 7;
        ageReason = `Unresolved for ${Math.round(hoursUnresolved)}h (24–72h escalation +7).`;
      } else if (hoursUnresolved >= 6) {
        agePts = 4;
        ageReason = `Unresolved for ${Math.round(hoursUnresolved)}h (6–24h escalation +4).`;
      }
    }
  } else if (input.status === 'Resolved') {
    ageReason = 'Ticket resolved; age escalation inactive (+0).';
  }

  factors.push({
    key: 'age',
    label: 'Unresolved Age Boost',
    points: agePts,
    maxPoints: 10,
    reason: ageReason,
  });

  let totalScore = Math.min(
    100,
    Math.max(0, factors.reduce((sum, factor) => sum + factor.points, 0))
  );

  // Critical safety override floor so life-safety hazards never fall below Critical
  let safetyFloorApplied = false;
  if (hasCriticalSafetyMatch && totalScore < 80) {
    totalScore = 80;
    safetyFloorApplied = true;
  }

  const level = scoreToPriorityLevel(totalScore);
  const topReasons = factors
    .filter((f) => f.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, 3)
    .map((f) => f.label.toLowerCase());

  const explanation = safetyFloorApplied
    ? `Escalated to Critical (${totalScore}/100) because critical safety keywords (${matchedKeywords.slice(0, 3).join(', ')}) triggered the life-safety floor, driven by ${topReasons.join(', ')}.`
    : `Scored ${totalScore}/100 (${level} priority) driven primarily by ${topReasons.join(', ')}.`;

  return {
    score: totalScore,
    level,
    factors,
    matchedKeywords,
    explanation,
  };
}
