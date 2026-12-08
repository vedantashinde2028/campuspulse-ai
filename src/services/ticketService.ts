import {
  ComplaintDraft,
  ComplaintTicket,
  Department,
  TicketStatus,
} from '../types/complaint';
import { generateTicketId, sanitizeText } from '../utils/formatters';
import { calculatePriority } from './priorityEngine';
import { routeDepartment } from './routingEngine';
import { computeSlaDeadline, getSlaTargetHours } from './slaEngine';

export interface ValidationErrors {
  title?: string;
  description?: string;
  location?: string;
  affectedStudents?: string;
}

export function validateComplaintDraft(draft: ComplaintDraft): ValidationErrors {
  const errors: ValidationErrors = {};
  const title = sanitizeText(draft.title, 140);
  const description = sanitizeText(draft.description, 1200);
  const location = sanitizeText(draft.location, 140);

  if (title.length < 6) {
    errors.title = 'Please enter a concise issue title (at least 6 characters).';
  }
  if (description.length < 15) {
    errors.description = 'Please describe the issue in detail (at least 15 characters).';
  }
  if (location.length < 3) {
    errors.location = 'Please select or enter a valid campus location.';
  }
  if (!Number.isFinite(draft.affectedStudents) || draft.affectedStudents < 1 || draft.affectedStudents > 5000) {
    errors.affectedStudents = 'Affected students must be between 1 and 5000.';
  }

  return errors;
}

export function createComplaintTicket(
  draft: ComplaintDraft,
  existingTickets: ComplaintTicket[],
  reporterId = 'student-aarav',
  nowMs = Date.now()
): ComplaintTicket {
  const title = sanitizeText(draft.title, 140);
  const description = sanitizeText(draft.description, 1200);
  const location = sanitizeText(draft.location, 140);
  const reporterName = sanitizeText(draft.reporterName || 'Aarav Sharma', 80) || 'Campus Student';
  const affectedStudents = Math.min(5000, Math.max(1, Math.round(draft.affectedStudents || 1)));

  const createdAt = new Date(nowMs).toISOString();
  const id = generateTicketId(
    existingTickets.map((t) => t.id),
    new Date(nowMs).getFullYear()
  );

  const routing = routeDepartment(draft.category, title, description);
  const priority = calculatePriority({
    category: draft.category,
    perceivedSeverity: draft.perceivedSeverity,
    title,
    description,
    location,
    affectedStudents,
    createdAtIso: createdAt,
    status: 'Pending',
    existingTickets,
    nowMs,
  });

  const slaTargetHours = getSlaTargetHours(priority.level);
  const slaDeadlineAt = computeSlaDeadline(createdAt, priority.level);

  return {
    id,
    title,
    description,
    category: draft.category,
    location,
    reporterName,
    reporterId,
    perceivedSeverity: draft.perceivedSeverity,
    affectedStudents,
    assignedDepartment: routing.primaryDepartment,
    autoRoutedDepartment: routing.primaryDepartment,
    isDepartmentOverridden: false,
    coAlertDepartment: routing.coAlertDepartment,
    priorityScore: priority.score,
    priorityLevel: priority.level,
    priorityFactors: priority.factors,
    matchedHazardKeywords: priority.matchedKeywords,
    priorityExplanation: priority.explanation,
    slaTargetHours,
    slaDeadlineAt,
    status: 'Pending',
    resolutionNotes: 'Ticket queued for department review.',
    createdAt,
    updatedAt: createdAt,
    isDemo: false,
    history: [
      {
        id: `${id}-h1`,
        timestamp: createdAt,
        actor: reporterName,
        role: 'student',
        action: 'Ticket Submitted',
        note: `${routing.routingReason} Priority ${priority.level} (${priority.score}/100).`,
      },
    ],
  };
}

export function upvoteExistingTicket(
  tickets: ComplaintTicket[],
  ticketId: string,
  studentName = 'Aarav Sharma',
  nowMs = Date.now()
): ComplaintTicket[] {
  const nowIso = new Date(nowMs).toISOString();
  return tickets.map((ticket) => {
    if (ticket.id !== ticketId) return ticket;
    const updatedAffected = ticket.affectedStudents + 1;
    const recalculated = calculatePriority({
      category: ticket.category,
      perceivedSeverity: ticket.perceivedSeverity,
      title: ticket.title,
      description: ticket.description,
      location: ticket.location,
      affectedStudents: updatedAffected,
      createdAtIso: ticket.createdAt,
      status: ticket.status,
      existingTickets: tickets,
      excludeTicketId: ticket.id,
      nowMs,
    });

    const newTargetHours = getSlaTargetHours(recalculated.level);
    const newDeadlineAt = computeSlaDeadline(ticket.createdAt, recalculated.level);

    return {
      ...ticket,
      affectedStudents: updatedAffected,
      priorityScore: recalculated.score,
      priorityLevel: recalculated.level,
      priorityFactors: recalculated.factors,
      matchedHazardKeywords: recalculated.matchedKeywords,
      priorityExplanation: recalculated.explanation,
      slaTargetHours: newTargetHours,
      slaDeadlineAt: newDeadlineAt,
      updatedAt: nowIso,
      history: [
        ...ticket.history,
        {
          id: `${ticket.id}-h${ticket.history.length + 1}`,
          timestamp: nowIso,
          actor: sanitizeText(studentName, 60) || 'Student',
          role: 'student',
          action: `Confirmed Same Issue (+1 Affected → ${updatedAffected})`,
          note: `Priority re-evaluated: ${recalculated.level} (${recalculated.score}/100).`,
        },
      ],
    };
  });
}

export interface AdminUpdatePayload {
  status?: TicketStatus;
  assignedDepartment?: Department;
  resolutionNotes?: string;
}

export function updateTicketByAdmin(
  tickets: ComplaintTicket[],
  ticketId: string,
  payload: AdminUpdatePayload,
  actorName = 'Campus Ops Lead',
  nowMs = Date.now()
): ComplaintTicket[] {
  const nowIso = new Date(nowMs).toISOString();

  return tickets.map((ticket) => {
    if (ticket.id !== ticketId) return ticket;

    const nextStatus = payload.status ?? ticket.status;
    const nextDepartment = payload.assignedDepartment ?? ticket.assignedDepartment;
    const nextNotes =
      payload.resolutionNotes !== undefined
        ? sanitizeText(payload.resolutionNotes, 600) || ticket.resolutionNotes
        : ticket.resolutionNotes;

    const changes: string[] = [];
    if (nextStatus !== ticket.status) {
      changes.push(`Status: ${ticket.status} → ${nextStatus}`);
    }
    if (nextDepartment !== ticket.assignedDepartment) {
      changes.push(`Department: ${ticket.assignedDepartment} → ${nextDepartment}`);
    }
    if (
      payload.resolutionNotes !== undefined &&
      sanitizeText(payload.resolutionNotes, 600) !== ticket.resolutionNotes
    ) {
      changes.push('Resolution notes updated');
    }

    if (changes.length === 0) return ticket;

    const resolvedAt =
      nextStatus === 'Resolved'
        ? ticket.resolvedAt ?? nowIso
        : undefined;

    return {
      ...ticket,
      status: nextStatus,
      assignedDepartment: nextDepartment,
      isDepartmentOverridden: nextDepartment !== ticket.autoRoutedDepartment,
      resolutionNotes: nextNotes,
      updatedAt: nowIso,
      resolvedAt,
      history: [
        ...ticket.history,
        {
          id: `${ticket.id}-h${ticket.history.length + 1}`,
          timestamp: nowIso,
          actor: actorName,
          role: 'admin',
          action: changes.join(' · '),
          note: nextNotes,
        },
      ],
    };
  });
}

export function exportTicketsToCsv(tickets: ComplaintTicket[]): string {
  const headers = [
    'Ticket ID',
    'Title',
    'Category',
    'Location',
    'Department',
    'Priority Level',
    'Priority Score',
    'Status',
    'Affected Students',
    'Created At',
    'SLA Target (h)',
    'Resolution Notes',
  ];

  const escapeCell = (val: string | number): string => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = tickets.map((t) =>
    [
      t.id,
      t.title,
      t.category,
      t.location,
      t.assignedDepartment,
      t.priorityLevel,
      t.priorityScore,
      t.status,
      t.affectedStudents,
      t.createdAt,
      t.slaTargetHours,
      t.resolutionNotes,
    ]
      .map(escapeCell)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
