export type IssueCategory =
  | 'Wi-Fi / Internet'
  | 'Electrical / Fan / Lighting'
  | 'Water / Plumbing'
  | 'Cleanliness / Washroom'
  | 'Furniture / Classroom'
  | 'Security / Safety';

export type Department =
  | 'IT Department'
  | 'Electrical Department'
  | 'Plumbing Department'
  | 'Housekeeping Department'
  | 'Maintenance Department'
  | 'Security Department';

export type PerceivedSeverity = 'Low' | 'Medium' | 'High' | 'Emergency';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type TicketStatus = 'Pending' | 'In Progress' | 'Resolved';

export type UserRole = 'student' | 'admin';

export type PageId =
  | 'dashboard'
  | 'report'
  | 'my-complaints'
  | 'admin'
  | 'analytics'
  | 'about';

export interface PriorityFactor {
  key: string;
  label: string;
  points: number;
  maxPoints: number;
  reason: string;
}

export interface PriorityAssessment {
  score: number;
  level: PriorityLevel;
  factors: PriorityFactor[];
  matchedKeywords: string[];
  explanation: string;
}

export type SlaHealth = 'On Track' | 'At Risk' | 'Breached' | 'Met' | 'Resolved Late';

export interface SlaEvaluation {
  targetHours: number;
  deadlineAt: string;
  elapsedHours: number;
  remainingHours: number;
  isBreached: boolean;
  health: SlaHealth;
  label: string;
}

export interface TicketHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole | 'system';
  action: string;
  note?: string;
}

export interface ComplaintTicket {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  reporterName: string;
  reporterId: string;
  perceivedSeverity: PerceivedSeverity;
  affectedStudents: number;
  assignedDepartment: Department;
  autoRoutedDepartment: Department;
  isDepartmentOverridden: boolean;
  coAlertDepartment?: Department;
  priorityScore: number;
  priorityLevel: PriorityLevel;
  priorityFactors: PriorityFactor[];
  matchedHazardKeywords: string[];
  priorityExplanation: string;
  slaTargetHours: number;
  slaDeadlineAt: string;
  status: TicketStatus;
  resolutionNotes: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  isDemo?: boolean;
  history: TicketHistoryEntry[];
}

export interface ComplaintDraft {
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  perceivedSeverity: PerceivedSeverity;
  affectedStudents: number;
  reporterName?: string;
}

export interface DuplicateMatch {
  ticket: ComplaintTicket;
  similarityScore: number; // 0 to 1
  reasons: string[];
}

export interface DepartmentPerformance {
  department: Department;
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  overdueOpen: number;
  avgResolutionHours: number | null;
  slaComplianceRate: number | null; // percentage 0-100
}

export interface CategoryBreakdown {
  category: IssueCategory;
  count: number;
  criticalOrHigh: number;
}

export interface LocationHotspot {
  location: string;
  total: number;
  unresolved: number;
  highestScore: number;
}

export interface AnalyticsSnapshot {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  criticalCount: number;
  highCount: number;
  criticalAndHighCount: number;
  overdueCount: number;
  avgResolutionHours: number | null;
  overallSlaComplianceRate: number | null;
  byDepartment: DepartmentPerformance[];
  byCategory: CategoryBreakdown[];
  byPriority: { level: PriorityLevel; count: number }[];
  hotspots: LocationHotspot[];
}
