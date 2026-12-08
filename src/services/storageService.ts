import { ComplaintTicket, UserRole } from '../types/complaint';
import { createInitialSampleTickets } from '../data/sampleComplaints';
import { ALL_CATEGORIES, ALL_DEPARTMENTS } from './routingEngine';

const TICKETS_STORAGE_KEY = 'campuspulse_ai_tickets_v1';
const ROLE_STORAGE_KEY = 'campuspulse_ai_role_v1';

const VALID_STATUSES = new Set(['Pending', 'In Progress', 'Resolved']);
const VALID_PRIORITIES = new Set(['Critical', 'High', 'Medium', 'Low']);
const VALID_SEVERITIES = new Set(['Low', 'Medium', 'High', 'Emergency']);
const VALID_CATEGORIES = new Set<string>(ALL_CATEGORIES);
const VALID_DEPARTMENTS = new Set<string>(ALL_DEPARTMENTS);

function isValidTicket(item: unknown): item is ComplaintTicket {
  if (!item || typeof item !== 'object') return false;
  const t = item as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    t.id.length > 0 &&
    typeof t.title === 'string' &&
    typeof t.description === 'string' &&
    typeof t.location === 'string' &&
    typeof t.category === 'string' &&
    VALID_CATEGORIES.has(t.category) &&
    typeof t.assignedDepartment === 'string' &&
    VALID_DEPARTMENTS.has(t.assignedDepartment) &&
    typeof t.priorityScore === 'number' &&
    Number.isFinite(t.priorityScore) &&
    typeof t.priorityLevel === 'string' &&
    VALID_PRIORITIES.has(t.priorityLevel) &&
    typeof t.perceivedSeverity === 'string' &&
    VALID_SEVERITIES.has(t.perceivedSeverity) &&
    typeof t.status === 'string' &&
    VALID_STATUSES.has(t.status) &&
    typeof t.createdAt === 'string' &&
    Array.isArray(t.history) &&
    Array.isArray(t.priorityFactors)
  );
}

export interface LoadTicketsResult {
  tickets: ComplaintTicket[];
  recoveredFromCorruption: boolean;
}

export function loadTicketsFromStorage(
  storage: Pick<Storage, 'getItem' | 'setItem'> = window.localStorage
): LoadTicketsResult {
  try {
    const raw = storage.getItem(TICKETS_STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialSampleTickets();
      saveTicketsToStorage(seeded, storage);
      return { tickets: seeded, recoveredFromCorruption: false };
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored tickets payload is not an array');
    }

    const validTickets = parsed.filter(isValidTicket);
    if (parsed.length > 0 && validTickets.length === 0) {
      throw new Error('All stored tickets failed validation');
    }

    return {
      tickets: validTickets,
      recoveredFromCorruption: validTickets.length !== parsed.length,
    };
  } catch {
    const fallback = createInitialSampleTickets();
    saveTicketsToStorage(fallback, storage);
    return { tickets: fallback, recoveredFromCorruption: true };
  }
}

export function saveTicketsToStorage(
  tickets: ComplaintTicket[],
  storage: Pick<Storage, 'setItem'> = window.localStorage
): boolean {
  try {
    storage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(tickets));
    return true;
  } catch {
    return false;
  }
}

export function resetDemoTickets(
  storage: Pick<Storage, 'setItem'> = window.localStorage
): ComplaintTicket[] {
  const fresh = createInitialSampleTickets();
  saveTicketsToStorage(fresh, storage);
  return fresh;
}

export function loadRoleFromStorage(
  storage: Pick<Storage, 'getItem'> = window.localStorage
): UserRole {
  try {
    const val = storage.getItem(ROLE_STORAGE_KEY);
    return val === 'admin' ? 'admin' : 'student';
  } catch {
    return 'student';
  }
}

export function saveRoleToStorage(
  role: UserRole,
  storage: Pick<Storage, 'setItem'> = window.localStorage
): void {
  try {
    storage.setItem(ROLE_STORAGE_KEY, role);
  } catch {
    // Ignore quota/private-mode storage failure
  }
}
