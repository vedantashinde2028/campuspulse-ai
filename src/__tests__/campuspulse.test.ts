import { describe, expect, it } from 'vitest';
import { createInitialSampleTickets } from '../data/sampleComplaints';
import { computeAnalytics } from '../services/analyticsEngine';
import { findPotentialDuplicates } from '../services/duplicateEngine';
import { calculatePriority } from '../services/priorityEngine';
import { routeDepartment } from '../services/routingEngine';
import { evaluateTicketSla } from '../services/slaEngine';
import {
  loadTicketsFromStorage,
  resetDemoTickets,
  saveTicketsToStorage,
} from '../services/storageService';
import {
  createComplaintTicket,
  updateTicketByAdmin,
  upvoteExistingTicket,
  validateComplaintDraft,
} from '../services/ticketService';

class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

describe('CampusPulse AI — Intelligent Engines & Workflows', () => {
  it('assigns Critical priority to exposed electrical wire hazards even if under-reported', () => {
    const result = calculatePriority({
      category: 'Electrical / Fan / Lighting',
      perceivedSeverity: 'Medium',
      title: 'Exposed live wire sparking in hostel hall',
      description: 'Live wire is exposed and sparking near drinking fountain.',
      location: 'Boys Hostel 1 — 3rd Floor Corridor',
      affectedStudents: 25,
    });

    expect(result.score).toBeGreaterThanOrEqual(80);
    expect(result.level).toBe('Critical');
    expect(result.matchedKeywords).toContain('exposed wire');
    expect(result.explanation.toLowerCase()).toContain('critical');
  });

  it('assigns Low priority to minor non-urgent furniture requests', () => {
    const result = calculatePriority({
      category: 'Furniture / Classroom',
      perceivedSeverity: 'Low',
      title: 'Wobbly desk screw in back corner',
      description: 'One desk leg bolt is slightly loose in Seminar Room 204.',
      location: 'Academic Block A — Seminar Room 204',
      affectedStudents: 1,
    });

    expect(result.score).toBeLessThan(30);
    expect(result.level).toBe('Low');
  });

  it('automatically routes all 6 categories and raises Security Co-Alert on hazards', () => {
    expect(routeDepartment('Wi-Fi / Internet').primaryDepartment).toBe('IT Department');
    expect(routeDepartment('Water / Plumbing').primaryDepartment).toBe('Plumbing Department');
    expect(routeDepartment('Cleanliness / Washroom').primaryDepartment).toBe(
      'Housekeeping Department'
    );
    expect(routeDepartment('Furniture / Classroom').primaryDepartment).toBe(
      'Maintenance Department'
    );
    expect(routeDepartment('Security / Safety').primaryDepartment).toBe(
      'Security Department'
    );

    const electricalHazard = routeDepartment(
      'Electrical / Fan / Lighting',
      'Fire sparks from switchboard',
      'Exposed wire burning'
    );
    expect(electricalHazard.primaryDepartment).toBe('Electrical Department');
    expect(electricalHazard.coAlertDepartment).toBe('Security Department');
  });

  it('detects duplicate unresolved complaints and boosts score on +1 Affected', () => {
    const seeded = createInitialSampleTickets();
    const matches = findPotentialDuplicates(
      {
        category: 'Wi-Fi / Internet',
        location: 'Central Library — 2nd Floor Reading Hall',
        title: 'Wi-Fi outage in 2nd floor reading hall',
        description: 'CampusNet-5G IP lease keeps failing in reading hall.',
      },
      seeded
    );

    expect(matches.length).toBeGreaterThan(0);
    const target = matches[0].ticket;
    expect(target.id).toBe('CP-2026-1004');

    const beforeCount = target.affectedStudents;
    const updatedList = upvoteExistingTicket(seeded, target.id, 'Test Student');
    const updatedTarget = updatedList.find((t) => t.id === target.id)!;

    expect(updatedTarget.affectedStudents).toBe(beforeCount + 1);
    expect(updatedTarget.history[updatedTarget.history.length - 1].action).toContain(
      '+1 Affected'
    );
  });

  it('rejects invalid submissions and generates unique IDs on valid submissions', () => {
    const invalidErrors = validateComplaintDraft({
      title: 'Hi',
      description: 'Broken',
      category: 'Wi-Fi / Internet',
      location: '',
      perceivedSeverity: 'Low',
      affectedStudents: 0,
    });

    expect(invalidErrors.title).toBeDefined();
    expect(invalidErrors.description).toBeDefined();
    expect(invalidErrors.location).toBeDefined();
    expect(invalidErrors.affectedStudents).toBeDefined();

    const seeded = createInitialSampleTickets();
    const created = createComplaintTicket(
      {
        title: 'Projector lamp burnt out in Hall 101',
        description:
          'Ceiling projector fails to power on before afternoon lecture.',
        category: 'Furniture / Classroom',
        location: 'Academic Block A — Lecture Hall 101',
        perceivedSeverity: 'Medium',
        affectedStudents: 40,
        reporterName: 'Aarav Sharma',
      },
      seeded
    );

    expect(created.id).toMatch(/^CP-\d{4}-\d{4,}$/);
    expect(seeded.some((t) => t.id === created.id)).toBe(false);
    expect(created.assignedDepartment).toBe('Maintenance Department');
  });

  it('tracks admin status updates, department overrides, and SLA breaches', () => {
    const nowMs = Date.now();
    const seeded = createInitialSampleTickets(nowMs);
    const first = seeded[0]; // 6.2h old Critical -> 4h SLA -> Breached

    expect(evaluateTicketSla(first, nowMs).isBreached).toBe(true);

    const updated = updateTicketByAdmin(
      seeded,
      first.id,
      {
        status: 'Resolved',
        assignedDepartment: 'Security Department',
        resolutionNotes: 'Isolated breaker and replaced conduit safely.',
      },
      'Campus Ops Lead',
      nowMs
    );

    const resolvedTicket = updated.find((t) => t.id === first.id)!;
    expect(resolvedTicket.status).toBe('Resolved');
    expect(resolvedTicket.isDepartmentOverridden).toBe(true);
    expect(resolvedTicket.resolvedAt).toBeDefined();
    expect(resolvedTicket.history.length).toBeGreaterThan(first.history.length);
  });

  it('safely recovers from corrupted localStorage and computes live analytics', () => {
    const storage = new MemoryStorage();
    storage.setItem('campuspulse_ai_tickets_v1', '{not valid json!!!');

    const recovered = loadTicketsFromStorage(storage);
    expect(recovered.recoveredFromCorruption).toBe(true);
    expect(recovered.tickets.length).toBe(10);

    saveTicketsToStorage(recovered.tickets, storage);
    const reloaded = loadTicketsFromStorage(storage);
    expect(reloaded.recoveredFromCorruption).toBe(false);
    expect(reloaded.tickets.length).toBe(10);

    const analytics = computeAnalytics(reloaded.tickets);
    expect(analytics.total).toBe(10);
    expect(analytics.pending + analytics.inProgress + analytics.resolved).toBe(10);
    expect(analytics.avgResolutionHours).not.toBeNull();

    const reset = resetDemoTickets(storage);
    expect(reset.length).toBe(10);
  });
});
