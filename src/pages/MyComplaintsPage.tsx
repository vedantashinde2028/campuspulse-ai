import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  FilePlus2,
  MapPin,
  Search,
  ThumbsUp,
} from 'lucide-react';
import {
  ComplaintTicket,
  PageId,
  TicketStatus,
} from '../types/complaint';
import { evaluateTicketSla } from '../services/slaEngine';
import { formatRelativeTime } from '../utils/formatters';
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/Badges';

interface MyComplaintsPageProps {
  tickets: ComplaintTicket[];
  onNavigate: (page: PageId) => void;
  onSelectTicket: (ticket: ComplaintTicket) => void;
  onUpvote: (ticketId: string) => void;
}

export const MyComplaintsPage: React.FC<MyComplaintsPageProps> = ({
  tickets,
  onNavigate,
  onSelectTicket,
  onUpvote,
}) => {
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [statusFilter, setStatusFilter] = useState<'All' | TicketStatus>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets
      .filter((t) => (scope === 'mine' ? t.reporterId === 'student-aarav' : true))
      .filter((t) => (statusFilter === 'All' ? true : t.status === statusFilter))
      .filter((t) =>
        q
          ? t.id.toLowerCase().includes(q) ||
            t.title.toLowerCase().includes(q) ||
            t.location.toLowerCase().includes(q) ||
            t.assignedDepartment.toLowerCase().includes(q)
          : true
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [tickets, scope, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            My Complaints & Campus Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track priority scores, assigned departments, SLA status, and
            resolution notes across your submissions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <FilePlus2 className="h-4 w-4" />
          Report New Issue
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                scope === 'mine'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              My Submissions
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                scope === 'all'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Campus Tickets
            </button>
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | TicketStatus)
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, title, location..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Ticket List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <ClipboardList className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-900">
            No matching complaints found
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Try clearing your filters or submit a new campus issue to see live
            prioritisation and routing in action.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((ticket) => {
            const sla = evaluateTicketSla(ticket);
            return (
              <div
                key={ticket.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300"
              >
                <div>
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
                    <SlaBadge health={sla.health} label={sla.label} />
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {ticket.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {ticket.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      {ticket.location}
                    </span>
                    <span>Dept: {ticket.assignedDepartment}</span>
                    <span>{formatRelativeTime(ticket.createdAt)}</span>
                  </div>

                  <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    <strong className="text-slate-800">Latest Update:</strong>{' '}
                    {ticket.resolutionNotes}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectTicket(ticket)}
                    className="text-xs font-bold text-blue-700 hover:underline"
                  >
                    View Score Breakdown & Timeline →
                  </button>

                  {ticket.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => onUpvote(ticket.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      +1 ({ticket.affectedStudents})
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
