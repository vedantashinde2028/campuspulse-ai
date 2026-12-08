import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CopyCheck,
  Send,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import {
  ComplaintDraft,
  ComplaintTicket,
  IssueCategory,
  PerceivedSeverity,
} from '../types/complaint';
import { findPotentialDuplicates } from '../services/duplicateEngine';
import { calculatePriority } from '../services/priorityEngine';
import { ALL_CATEGORIES, routeDepartment } from '../services/routingEngine';
import { getSlaTargetHours } from '../services/slaEngine';
import { validateComplaintDraft } from '../services/ticketService';
import { CAMPUS_LOCATIONS } from '../utils/formatters';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import { PriorityBreakdownCard } from '../components/PriorityBreakdownCard';

interface ReportIssuePageProps {
  existingTickets: ComplaintTicket[];
  onSubmitNew: (draft: ComplaintDraft) => ComplaintTicket;
  onJoinDuplicate: (ticketId: string, studentName: string) => void;
  onViewTicket: (ticket: ComplaintTicket) => void;
}

const INITIAL_DRAFT: ComplaintDraft = {
  title: '',
  description: '',
  category: 'Electrical / Fan / Lighting',
  location: CAMPUS_LOCATIONS[0],
  perceivedSeverity: 'Medium',
  affectedStudents: 15,
  reporterName: 'Aarav Sharma',
};

export const ReportIssuePage: React.FC<ReportIssuePageProps> = ({
  existingTickets,
  onSubmitNew,
  onJoinDuplicate,
  onViewTicket,
}) => {
  const [draft, setDraft] = useState<ComplaintDraft>(INITIAL_DRAFT);
  const [customLocation, setCustomLocation] = useState('');
  const [useCustomLocation, setUseCustomLocation] = useState(false);
  const [submittedErrors, setSubmittedErrors] = useState<Record<string, string>>({});
  const [createdTicket, setCreatedTicket] = useState<ComplaintTicket | null>(null);
  const [joinedTicketId, setJoinedTicketId] = useState<string | null>(null);

  const effectiveLocation = useCustomLocation ? customLocation : draft.location;

  const livePriority = useMemo(
    () =>
      calculatePriority({
        category: draft.category,
        perceivedSeverity: draft.perceivedSeverity,
        title: draft.title,
        description: draft.description,
        location: effectiveLocation,
        affectedStudents: draft.affectedStudents,
        existingTickets,
      }),
    [draft, effectiveLocation, existingTickets]
  );

  const liveRouting = useMemo(
    () => routeDepartment(draft.category, draft.title, draft.description),
    [draft.category, draft.title, draft.description]
  );

  const duplicates = useMemo(
    () =>
      findPotentialDuplicates(
        {
          title: draft.title,
          description: draft.description,
          category: draft.category,
          location: effectiveLocation,
        },
        existingTickets
      ),
    [draft.title, draft.description, draft.category, effectiveLocation, existingTickets]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: ComplaintDraft = {
      ...draft,
      location: effectiveLocation,
    };
    const errors = validateComplaintDraft(payload);
    if (Object.keys(errors).length > 0) {
      setSubmittedErrors(errors as Record<string, string>);
      return;
    }

    setSubmittedErrors({});
    const ticket = onSubmitNew(payload);
    setCreatedTicket(ticket);
    setJoinedTicketId(null);
    setDraft(INITIAL_DRAFT);
    setCustomLocation('');
    setUseCustomLocation(false);
  };

  const applySamplePreset = (preset: 'hazard' | 'wifi' | 'plumbing') => {
    setCreatedTicket(null);
    setJoinedTicketId(null);
    setSubmittedErrors({});
    setUseCustomLocation(false);
    if (preset === 'hazard') {
      setDraft({
        title: 'Exposed electrical wire sparking in Lecture Hall 101',
        description:
          'Switchboard panel beside the podium has exposed live wire and produced sparks when turning on the AC.',
        category: 'Electrical / Fan / Lighting',
        location: 'Academic Block A — Lecture Hall 101',
        perceivedSeverity: 'Emergency',
        affectedStudents: 60,
        reporterName: 'Aarav Sharma',
      });
    } else if (preset === 'wifi') {
      setDraft({
        title: 'Wi-Fi outage on 2nd floor reading hall',
        description:
          'Unable to connect to CampusNet-5G in the Central Library reading hall; IP assignment keeps failing.',
        category: 'Wi-Fi / Internet',
        location: 'Central Library — 2nd Floor Reading Hall',
        perceivedSeverity: 'High',
        affectedStudents: 55,
        reporterName: 'Aarav Sharma',
      });
    } else {
      setDraft({
        title: 'Washroom pipe leakage near Ground Floor sinks',
        description:
          'Continuous water leakage from the PVC joint is flooding the entrance of Boys Hostel 2 washroom.',
        category: 'Water / Plumbing',
        location: 'Boys Hostel 2 — Ground Floor Washroom',
        perceivedSeverity: 'High',
        affectedStudents: 35,
        reporterName: 'Aarav Sharma',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Report a Campus Issue
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Watch the deterministic triage engine score urgency, check for
            duplicates, and assign the responsible department in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Quick Test Presets:</span>
          <button
            type="button"
            onClick={() => applySamplePreset('hazard')}
            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Critical Wire Hazard
          </button>
          <button
            type="button"
            onClick={() => applySamplePreset('wifi')}
            className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            Duplicate Wi-Fi Test
          </button>
          <button
            type="button"
            onClick={() => applySamplePreset('plumbing')}
            className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
          >
            Duplicate Plumbing Test
          </button>
        </div>
      </div>

      {createdTicket && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-bold">
                Ticket <span className="font-mono-code">{createdTicket.id}</span> submitted and routed!
              </p>
              <p className="text-xs text-emerald-800">
                Assigned to <strong>{createdTicket.assignedDepartment}</strong> ·{' '}
                Priority <strong>{createdTicket.priorityLevel} ({createdTicket.priorityScore}/100)</strong> ·{' '}
                Target SLA <strong>{createdTicket.slaTargetHours}h</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onViewTicket(createdTicket)}
            className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            View Ticket Details
          </button>
        </div>
      )}

      {joinedTicketId && (
        <div className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          <ThumbsUp className="h-5 w-5 shrink-0 text-blue-600" />
          <span>
            Confirmed impact on existing ticket{' '}
            <strong className="font-mono-code">{joinedTicketId}</strong>.
            Affected student count and priority score have been updated!
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Student Name
              </label>
              <input
                type="text"
                value={draft.reporterName}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, reporterName: e.target.value }))
                }
                placeholder="Your full name"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Issue Category *
              </label>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    category: e.target.value as IssueCategory,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Campus Location *
              </label>
              <button
                type="button"
                onClick={() => setUseCustomLocation((v) => !v)}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                {useCustomLocation ? 'Choose preset location' : 'Enter custom location'}
              </button>
            </div>
            {useCustomLocation ? (
              <input
                type="text"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                placeholder="e.g., Mechanical Workshop — Bay 3"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            ) : (
              <select
                value={draft.location}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, location: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            )}
            {submittedErrors.location && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {submittedErrors.location}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Issue Title *
            </label>
            <input
              type="text"
              value={draft.title}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Concise summary (e.g., Exposed wire sparking near hostel water cooler)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {submittedErrors.title && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {submittedErrors.title}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Detailed Description *
            </label>
            <textarea
              rows={4}
              value={draft.description}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Describe exact symptoms, safety risks (sparks, flooding, broken glass, outage), and impact..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {submittedErrors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {submittedErrors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Perceived Severity
              </label>
              <select
                value={draft.perceivedSeverity}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    perceivedSeverity: e.target.value as PerceivedSeverity,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="Low">Low — Minor inconvenience</option>
                <option value="Medium">Medium — Disrupts regular work</option>
                <option value="High">High — Major outage or hazard</option>
                <option value="Emergency">Emergency — Immediate safety risk</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Estimated Affected Students
              </label>
              <input
                type="number"
                min={1}
                max={5000}
                value={draft.affectedStudents}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    affectedStudents: Number(e.target.value),
                  }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
              {submittedErrors.affectedStudents && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {submittedErrors.affectedStudents}
                </p>
              )}
            </div>
          </div>

          {/* Duplicate Detection Banner */}
          {duplicates.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
              <div className="flex items-start gap-2.5">
                <CopyCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-amber-950">
                    Similar Unresolved Complaint Detected
                  </h3>
                  <p className="mt-0.5 text-xs text-amber-900">
                    To avoid clutter, you can boost an existing ticket (+1
                    Affected) instead of opening a duplicate—or still submit
                    separately below.
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {duplicates.map(({ ticket, similarityScore, reasons }) => (
                  <div
                    key={ticket.id}
                    className="rounded-xl border border-amber-200 bg-white p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code rounded bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
                          {ticket.id}
                        </span>
                        <StatusBadge status={ticket.status} />
                        <PriorityBadge
                          level={ticket.priorityLevel}
                          score={ticket.priorityScore}
                        />
                      </div>
                      <span className="text-xs font-bold text-amber-800">
                        {Math.round(similarityScore * 100)}% Match
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-slate-900">
                      {ticket.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {reasons.join(' · ')} · Currently {ticket.affectedStudents}{' '}
                      affected
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onJoinDuplicate(
                            ticket.id,
                            draft.reporterName || 'Aarav Sharma'
                          );
                          setJoinedTicketId(ticket.id);
                          setDraft(INITIAL_DRAFT);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Join Existing Ticket (+1 Affected)
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewTicket(ticket)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Inspect Ticket
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500">
              {duplicates.length > 0
                ? 'You can still submit as a separate complaint.'
                : 'Validated & persisted locally in browser storage.'}
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              <Send className="h-4 w-4" />
              {duplicates.length > 0
                ? 'Submit as Separate Complaint'
                : 'Submit Complaint'}
            </button>
          </div>
        </form>

        {/* Live Intelligence Preview Column */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-800">
              <Sparkles className="h-4 w-4" />
              Live Automated Routing Preview
            </div>
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-blue-100 bg-white p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {liveRouting.primaryDepartment}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {liveRouting.routingReason}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold text-blue-700">
                  Target SLA Window: {getSlaTargetHours(livePriority.level)} hours
                </p>
              </div>
            </div>

            {liveRouting.coAlertDepartment && (
              <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                Co-Alert triggered for {liveRouting.coAlertDepartment}
              </div>
            )}
          </div>

          <PriorityBreakdownCard assessment={livePriority} />
        </div>
      </div>
    </div>
  );
};
