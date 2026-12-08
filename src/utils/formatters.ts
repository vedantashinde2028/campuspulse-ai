export const CAMPUS_LOCATIONS: string[] = [
  'Academic Block A — Lecture Hall 101',
  'Academic Block A — Seminar Room 204',
  'Academic Block B — Computer Lab 2',
  'Academic Block C — Physics Lab',
  'Central Library — 2nd Floor Reading Hall',
  'Central Library — Ground Floor Lobby',
  'Boys Hostel 1 — 3rd Floor Corridor',
  'Boys Hostel 2 — Ground Floor Washroom',
  'Girls Hostel A — 2nd Floor Wing',
  'Main Auditorium — Stage & Control Booth',
  'Student Cafeteria & Mess Hall',
  'Main Campus Gate & Parking Zone',
];

export function normalizeLocation(location: string): string {
  return location
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractBuildingPrefix(location: string): string {
  const parts = location.split(/—|-|,/);
  return normalizeLocation(parts[0] || location);
}

export function formatRelativeTime(isoDate: string, nowMs = Date.now()): string {
  const targetMs = new Date(isoDate).getTime();
  if (Number.isNaN(targetMs)) return 'Unknown time';
  const diffMs = nowMs - targetMs;
  const absMins = Math.round(Math.abs(diffMs) / 60000);

  if (absMins < 1) return 'Just now';
  if (absMins < 60) return `${absMins}m ago`;
  const absHours = Math.round(absMins / 60);
  if (absHours < 24) return `${absHours}h ago`;
  const absDays = Math.round(absHours / 24);
  return `${absDays}d ago`;
}

export function formatDateTime(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDurationHours(hours: number | null): string {
  if (hours === null || Number.isNaN(hours)) return 'N/A';
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m`;
  if (hours < 24) return `${hours.toFixed(1)}h`;
  const days = Math.floor(hours / 24);
  const remHours = Math.round(hours % 24);
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

export function generateTicketId(existingIds: string[], year = new Date().getFullYear()): string {
  const existingSet = new Set(existingIds);
  const maxSeq = existingIds.reduce((max, id) => {
    const match = id.match(/^CP-\d{4}-(\d{4,})$/);
    if (!match) return max;
    const num = Number.parseInt(match[1], 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 1000);

  let next = maxSeq + 1;
  let candidate = `CP-${year}-${next}`;
  while (existingSet.has(candidate)) {
    next += 1;
    candidate = `CP-${year}-${next}`;
  }
  return candidate;
}

export function sanitizeText(value: string, maxLength = 1000): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}
