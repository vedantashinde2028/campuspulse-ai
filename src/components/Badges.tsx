import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  ShieldAlert,
  Timer,
} from 'lucide-react';
import {
  PriorityLevel,
  SlaHealth,
  TicketStatus,
} from '../types/complaint';

export const PriorityBadge: React.FC<{
  level: PriorityLevel;
  score?: number;
}> = ({ level, score }) => {
  const styles: Record<PriorityLevel, string> = {
    Critical: 'bg-rose-50 text-rose-700 border-rose-200',
    High: 'bg-amber-50 text-amber-800 border-amber-200',
    Medium: 'bg-blue-50 text-blue-700 border-blue-200',
    Low: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const icons: Record<PriorityLevel, React.ReactNode> = {
    Critical: <Flame className="h-3.5 w-3.5 text-rose-600" />,
    High: <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />,
    Medium: <ShieldAlert className="h-3.5 w-3.5 text-blue-600" />,
    Low: <Clock className="h-3.5 w-3.5 text-slate-500" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[level]}`}
    >
      {icons[level]}
      <span>{level}</span>
      {score !== undefined && (
        <span className="font-mono-code opacity-80">({score})</span>
      )}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: TicketStatus }> = ({ status }) => {
  const styles: Record<TicketStatus, string> = {
    Pending: 'bg-amber-50 text-amber-800 border-amber-200',
    'In Progress': 'bg-sky-50 text-sky-700 border-sky-200',
    Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  const dotColors: Record<TicketStatus, string> = {
    Pending: 'bg-amber-500',
    'In Progress': 'bg-sky-600',
    Resolved: 'bg-emerald-600',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[status]}`} />
      <span>{status}</span>
    </span>
  );
};

export const SlaBadge: React.FC<{ health: SlaHealth; label: string }> = ({
  health,
  label,
}) => {
  const styles: Record<SlaHealth, string> = {
    Breached: 'bg-rose-100 text-rose-800 border-rose-300',
    'At Risk': 'bg-amber-100 text-amber-900 border-amber-300',
    'On Track': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Met: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Resolved Late': 'bg-slate-100 text-slate-700 border-slate-300',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${styles[health]}`}
    >
      {health === 'Met' ? (
        <CheckCircle2 className="h-3 w-3" />
      ) : (
        <Timer className="h-3 w-3" />
      )}
      <span>{label}</span>
    </span>
  );
};
