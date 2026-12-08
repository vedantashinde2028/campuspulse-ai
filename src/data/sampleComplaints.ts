import {
  ComplaintDraft,
  ComplaintTicket,
  Department,
  TicketHistoryEntry,
  TicketStatus,
} from '../types/complaint';
import { calculatePriority } from '../services/priorityEngine';
import { routeDepartment } from '../services/routingEngine';
import { computeSlaDeadline } from '../services/slaEngine';

interface SeedBlueprint {
  id: string;
  draft: ComplaintDraft;
  reporterId: string;
  hoursAgoCreated: number;
  hoursAgoUpdated: number;
  hoursAgoResolved?: number;
  status: TicketStatus;
  overrideDepartment?: Department;
  resolutionNotes: string;
  extraNotes?: string[];
}

const SEED_BLUEPRINTS: SeedBlueprint[] = [
  {
    id: 'CP-2026-1001',
    draft: {
      title: 'Exposed live wires sparking near hostel water cooler',
      description:
        'A junction box cover tore off next to the drinking water cooler and exposed live wires are emitting sparks whenever the compressor kicks on. Severe shock and fire hazard.',
      category: 'Electrical / Fan / Lighting',
      location: 'Boys Hostel 1 — 3rd Floor Corridor',
      perceivedSeverity: 'Emergency',
      affectedStudents: 65,
      reporterName: 'Aarav Sharma',
    },
    reporterId: 'student-aarav',
    hoursAgoCreated: 6.2,
    hoursAgoUpdated: 4.5,
    status: 'Pending',
    resolutionNotes: 'Awaiting urgent electrical isolation and conduit replacement.',
  },
  {
    id: 'CP-2026-1002',
    draft: {
      title: 'Smoke smell and frequent breaker trips in cafeteria panel',
      description:
        'Main exhaust distribution board near the student cafeteria counter is overheating with visible smoke smell during lunch rush.',
      category: 'Security / Safety',
      location: 'Student Cafeteria & Mess Hall',
      perceivedSeverity: 'Emergency',
      affectedStudents: 110,
      reporterName: 'Sneha Kulkarni',
    },
    reporterId: 'student-sneha',
    hoursAgoCreated: 1.5,
    hoursAgoUpdated: 0.8,
    status: 'In Progress',
    resolutionNotes: 'Security isolated zone; Electrical & Safety team inspecting thermal load.',
    extraNotes: ['Field safety officer cordoned off panel perimeter.'],
  },
  {
    id: 'CP-2026-1003',
    draft: {
      title: 'Washroom supply pipe leakage flooding ground floor corridor',
      description:
        'Main overhead PVC supply joint burst behind the sinks, causing continuous water leakage and slippery flooding across the washroom entrance.',
      category: 'Water / Plumbing',
      location: 'Boys Hostel 2 — Ground Floor Washroom',
      perceivedSeverity: 'High',
      affectedStudents: 48,
      reporterName: 'Aarav Sharma',
    },
    reporterId: 'student-aarav',
    hoursAgoCreated: 28,
    hoursAgoUpdated: 14,
    status: 'Pending',
    resolutionNotes: 'Reported by multiple hostel residents; valve shutdown queued.',
  },
  {
    id: 'CP-2026-1004',
    draft: {
      title: 'Campus Wi-Fi authentication outage in Reading Hall',
      description:
        'Students on the 2nd floor reading hall cannot obtain IP leases on CampusNet-5G. Complete Wi-Fi outage blocking research and exam prep.',
      category: 'Wi-Fi / Internet',
      location: 'Central Library — 2nd Floor Reading Hall',
      perceivedSeverity: 'High',
      affectedStudents: 95,
      reporterName: 'Rohan Deshmukh',
    },
    reporterId: 'student-rohan',
    hoursAgoCreated: 5,
    hoursAgoUpdated: 1.5,
    status: 'In Progress',
    resolutionNotes: 'IT Network engineer replacing faulty PoE access point switch.',
    extraNotes: ['Diagnostics confirmed DHCP relay drop on AP-LIB-204.'],
  },
  {
    id: 'CP-2026-1005',
    draft: {
      title: 'Main gate CCTV blind spot and broken entry floodlight',
      description:
        'Two perimeter floodlights and the north gate CCTV camera went offline after last night rain, leaving the parking lane dark.',
      category: 'Security / Safety',
      location: 'Main Campus Gate & Parking Zone',
      perceivedSeverity: 'High',
      affectedStudents: 80,
      reporterName: 'Meera Nair',
    },
    reporterId: 'student-meera',
    hoursAgoCreated: 10,
    hoursAgoUpdated: 8,
    status: 'Pending',
    resolutionNotes: 'Logged for night patrol inspection and camera power check.',
  },
  {
    id: 'CP-2026-1006',
    draft: {
      title: 'Shattered glass pane on lab corridor swing door',
      description:
        'Upper tempered glass panel shattered after wind slam, leaving broken glass shards near Physics Lab doorway.',
      category: 'Security / Safety',
      location: 'Academic Block C — Physics Lab',
      perceivedSeverity: 'Emergency',
      affectedStudents: 40,
      reporterName: 'Aarav Sharma',
    },
    reporterId: 'student-aarav',
    hoursAgoCreated: 18,
    hoursAgoUpdated: 15.5,
    hoursAgoResolved: 15.5,
    status: 'Resolved',
    overrideDepartment: 'Maintenance Department',
    resolutionNotes: 'Shards cleared immediately; temporary plywood fitted and new laminated glass installed.',
    extraNotes: ['Reassigned from Security to Maintenance for glazing replacement.'],
  },
  {
    id: 'CP-2026-1007',
    draft: {
      title: 'Classroom ceiling projector flickering and HDMI port loose',
      description:
        'Overhead projector disconnects every 5 minutes during morning lectures, disrupting slide visibility for the back rows.',
      category: 'Furniture / Classroom',
      location: 'Academic Block A — Lecture Hall 101',
      perceivedSeverity: 'Medium',
      affectedStudents: 42,
      reporterName: 'Aarav Sharma',
    },
    reporterId: 'student-aarav',
    hoursAgoCreated: 14,
    hoursAgoUpdated: 3,
    status: 'In Progress',
    resolutionNotes: 'Technician scheduled between 1:00 PM and 2:00 PM break to swap HDMI wall plate.',
  },
  {
    id: 'CP-2026-1008',
    draft: {
      title: 'Washroom drain clogged with unpleasant odor and standing water',
      description:
        'Floor trap in the east wing washroom is blocked, causing slow drainage and hygiene concern for residents.',
      category: 'Cleanliness / Washroom',
      location: 'Girls Hostel A — 2nd Floor Wing',
      perceivedSeverity: 'Medium',
      affectedStudents: 30,
      reporterName: 'Ananya Joshi',
    },
    reporterId: 'student-ananya',
    hoursAgoCreated: 8,
    hoursAgoUpdated: 6,
    status: 'Pending',
    resolutionNotes: 'Queued for morning deep-cleaning and drain descaling shift.',
  },
  {
    id: 'CP-2026-1009',
    draft: {
      title: 'Lab row B Ethernet ports offline before practical assessment',
      description:
        'Twelve lab workstations in row B lost intranet connectivity due to a dead uplink port.',
      category: 'Wi-Fi / Internet',
      location: 'Academic Block B — Computer Lab 2',
      perceivedSeverity: 'High',
      affectedStudents: 24,
      reporterName: 'Aarav Sharma',
    },
    reporterId: 'student-aarav',
    hoursAgoCreated: 96,
    hoursAgoUpdated: 16,
    hoursAgoResolved: 16,
    status: 'Resolved',
    resolutionNotes: 'Replaced damaged Cat6 patch cables and reconfigured VLAN trunk on Switch-B2.',
  },
  {
    id: 'CP-2026-1010',
    draft: {
      title: 'Loose bench bolts in back row of Seminar Room 204',
      description:
        'Three dual-desk frames wobble slightly when writing; no sharp edges but needs tightening.',
      category: 'Furniture / Classroom',
      location: 'Academic Block A — Seminar Room 204',
      perceivedSeverity: 'Low',
      affectedStudents: 6,
      reporterName: 'Kabir Verma',
    },
    reporterId: 'student-kabir',
    hoursAgoCreated: 12,
    hoursAgoUpdated: 12,
    status: 'Pending',
    resolutionNotes: 'Scheduled for routine weekly carpentry check.',
  },
];

export function createInitialSampleTickets(nowMs = Date.now()): ComplaintTicket[] {
  const tickets: ComplaintTicket[] = [];

  for (const seed of SEED_BLUEPRINTS) {
    const createdAt = new Date(nowMs - seed.hoursAgoCreated * 3600 * 1000).toISOString();
    const updatedAt = new Date(nowMs - seed.hoursAgoUpdated * 3600 * 1000).toISOString();
    const resolvedAt =
      seed.hoursAgoResolved !== undefined
        ? new Date(nowMs - seed.hoursAgoResolved * 3600 * 1000).toISOString()
        : undefined;

    const routing = routeDepartment(seed.draft.category, seed.draft.title, seed.draft.description);
    const priority = calculatePriority({
      category: seed.draft.category,
      perceivedSeverity: seed.draft.perceivedSeverity,
      title: seed.draft.title,
      description: seed.draft.description,
      location: seed.draft.location,
      affectedStudents: seed.draft.affectedStudents,
      createdAtIso: createdAt,
      status: seed.status,
      existingTickets: tickets,
      nowMs,
    });

    const assignedDepartment = seed.overrideDepartment ?? routing.primaryDepartment;
    const isDepartmentOverridden = Boolean(
      seed.overrideDepartment && seed.overrideDepartment !== routing.primaryDepartment
    );

    const history: TicketHistoryEntry[] = [
      {
        id: `${seed.id}-h1`,
        timestamp: createdAt,
        actor: seed.draft.reporterName || 'Student',
        role: 'student' as const,
        action: 'Ticket Submitted',
        note: `Auto-routed to ${routing.primaryDepartment} · Initial priority ${priority.level} (${priority.score}/100).`,
      },
    ];

    if (isDepartmentOverridden) {
      history.push({
        id: `${seed.id}-h-ovr`,
        timestamp: new Date(new Date(createdAt).getTime() + 25 * 60000).toISOString(),
        actor: 'Campus Ops Lead',
        role: 'admin' as const,
        action: `Department Reassigned → ${assignedDepartment}`,
        note: seed.extraNotes?.[0] || 'Manual operational reassignment.',
      });
    }

    if (seed.status === 'In Progress') {
      history.push({
        id: `${seed.id}-h2`,
        timestamp: updatedAt,
        actor: `${assignedDepartment} Lead`,
        role: 'admin' as const,
        action: 'Status Updated → In Progress',
        note: seed.resolutionNotes,
      });
    } else if (seed.status === 'Resolved' && resolvedAt) {
      history.push({
        id: `${seed.id}-h2`,
        timestamp: new Date(new Date(createdAt).getTime() + 45 * 60000).toISOString(),
        actor: `${assignedDepartment} Lead`,
        role: 'admin' as const,
        action: 'Status Updated → In Progress',
        note: 'Technician dispatched to location.',
      });
      history.push({
        id: `${seed.id}-h3`,
        timestamp: resolvedAt,
        actor: `${assignedDepartment} Lead`,
        role: 'admin' as const,
        action: 'Status Updated → Resolved',
        note: seed.resolutionNotes,
      });
    }

    tickets.push({
      id: seed.id,
      title: seed.draft.title,
      description: seed.draft.description,
      category: seed.draft.category,
      location: seed.draft.location,
      reporterName: seed.draft.reporterName || 'Campus Student',
      reporterId: seed.reporterId,
      perceivedSeverity: seed.draft.perceivedSeverity,
      affectedStudents: seed.draft.affectedStudents,
      assignedDepartment,
      autoRoutedDepartment: routing.primaryDepartment,
      isDepartmentOverridden,
      coAlertDepartment: routing.coAlertDepartment,
      priorityScore: priority.score,
      priorityLevel: priority.level,
      priorityFactors: priority.factors,
      matchedHazardKeywords: priority.matchedKeywords,
      priorityExplanation: priority.explanation,
      slaTargetHours:
        priority.level === 'Critical'
          ? 4
          : priority.level === 'High'
            ? 24
            : priority.level === 'Medium'
              ? 72
              : 168,
      slaDeadlineAt: computeSlaDeadline(createdAt, priority.level),
      status: seed.status,
      resolutionNotes: seed.resolutionNotes,
      createdAt,
      updatedAt,
      resolvedAt,
      isDemo: true,
      history,
    });
  }

  return tickets;
}
