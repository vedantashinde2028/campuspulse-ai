import React, { useState } from 'react';
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  History,
  MapPin,
  ShieldCheck,
  ThumbsUp,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  ComplaintTicket,
  Department,
  TicketStatus,
  UserRole,
} from '../types/complaint';
import { ALL_DEPARTMENTS } from '../services/routingEngine';
import { evaluateTicketSla } from '../services/slaEngine';
import { formatDateTime } from '../utils/formatters';
import { PriorityBadge, SlaBadge, StatusBadge } from './Badges';
import { PriorityBreakdownCard } from './PriorityBreakdownCard';

interface TicketDetailModalProps {
  ticket: ComplaintTicket | null;
  role: UserRole;
  onClose: () => void;
  onUpvote: (ticketId: string) => void;
  onAdminUpdate: (
    ticketId: string,
    payload: {
      status?: TicketStatus;
      assignedDepartment?: Department;
      resolutionNotes?: string;
    }
  ) => void;
}

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({
  ticket,
  role,
  onClose,
  onUpvote,
  onAdminUpdate,
}) => {
  const [draftStatus, setDraftStatus] = useState<TicketStatus>(
    ticket?.status ?? 'Pending'
  );
  const [draftDepartment, setDraftDepartment] = useState<Department>(
    ticket?.assignedDepartment ?? 'Maintenance Department'
  );
  const [draftNotes, setDraftNotes] = useState<string>(
    ticket?.resolutionNotes ?? ''
  );
  const [savedNotice, setSavedNotice] = useState(false);

  if (!ticket) return null;

  const sla = evaluateTicketSla(ticket);

  const handleSaveAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    onAdminUpdate(ticket.id, {
      status: draftStatus,
      assignedDepartment: draftDepartment,
      resolutionNotes: draftNotes,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code rounded-md bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
                {ticket.id}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge
                level={ticket.priorityLevel}
                score={ticket.priorityScore}
              />
              <SlaBadge health={sla.health} label={sla.label} />
              {ticket.isDemo && (
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  Demo Record
                </span>
              )}
            </div>
            <h2
              id="ticket-modal-title"
              className="mt-2 text-lg font-bold text-slate-900 sm:text-xl"
            >
              {ticket.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close ticket details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 sm:p-6 lg:grid-cols-12">
          {/* Left column */}
          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Complaint Description
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {ticket.description}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>
                    <strong className="text-slate-800">Location:</strong>{' '}
                    {ticket.location}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Building2 className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>
                    <strong className="text-slate-800">Department:</strong>{' '}
                    {ticket.assignedDepartment}
                    {ticket.isDepartmentOverridden && (
                      <span className="ml-1 rounded bg-amber-100 px-1 py-0.5 text-[10px] font-semibold text-amber-800">
                        Override
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <User className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>
                    <strong className="text-slate-800">Reporter:</strong>{' '}
                    {ticket.reporterName}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Users className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>
                    <strong className="text-slate-800">Affected:</strong>{' '}
                    {ticket.affectedStudents} students
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 sm:col-span-2">
                  <CalendarClock className="h-4 w-4 shrink-0 text-blue-600" />
                  <span>
                    <strong className="text-slate-800">Submitted:</strong>{' '}
                    {formatDateTime(ticket.createdAt)} ·{' '}
                    <strong className="text-slate-800">SLA Target:</strong>{' '}
                    {ticket.slaTargetHours}h
                  </span>
                </div>
              </div>

              {ticket.coAlertDepartment && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-rose-600" />
                  Safety Co-Alert dispatched to {ticket.coAlertDepartment}.
                </div>
              )}
            </div>

            {/* Resolution notes */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Official Resolution Notes
              </h3>
              <p className="mt-2 text-sm text-slate-700">
                {ticket.resolutionNotes || 'No resolution notes recorded yet.'}
              </p>
            </div>

            {/* Student Confirm / Escalate */}
            {role === 'student' && ticket.status !== 'Resolved' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Also affected by this issue?
                  </p>
                  <p className="text-xs text-slate-600">
                    Adding your confirmation updates the affected count and
                    re-evaluates priority automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUpvote(ticket.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  +1 Affected ({ticket.affectedStudents})
                </button>
              </div>
            )}

            {/* Admin Controls */}
            {role === 'admin' && (
              <form
                onSubmit={handleSaveAdmin}
                className="space-y-3 rounded-xl border border-blue-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                    Administrator Action Panel
                  </h3>
                  {savedNotice && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Ticket Status
                    </label>
                    <select
                      value={draftStatus}
                      onChange={(e) =>
                        setDraftStatus(e.target.value as TicketStatus)
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Assigned Department
                    </label>
                    <select
                      value={draftDepartment}
                      onChange={(e) =>
                        setDraftDepartment(e.target.value as Department)
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                    >
                      {ALL_DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                          {dept === ticket.autoRoutedDepartment
                            ? ' (Auto-Routed)'
                            : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Resolution / Field Action Notes
                  </label>
                  <textarea
                    rows={2}
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    placeholder="Document technician dispatch, root cause, or fix verification..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    Apply Update & Log Audit Trail
                  </button>
                </div>
              </form>
            )}

            {/* Audit history */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-slate-500" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status & Audit History ({ticket.history.length})
                </h3>
              </div>
              <ol className="mt-3 space-y-3 border-l-2 border-slate-200 pl-4">
                {[...ticket.history].reverse().map((entry) => (
                  <li key={entry.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-600" />
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-slate-900">
                        {entry.action}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(entry.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-500">
                      By {entry.actor}
                    </p>
                    {entry.note && (
                      <p className="mt-0.5 text-xs text-slate-600">
                        {entry.note}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right column: Priority explanation */}
          <div className="lg:col-span-5">
            <PriorityBreakdownCard
              assessment={{
                score: ticket.priorityScore,
                level: ticket.priorityLevel,
                factors: ticket.priorityFactors,
                matchedKeywords: ticket.matchedHazardKeywords,
                explanation: ticket.priorityExplanation,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
