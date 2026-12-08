import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  Download,
  FilterX,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AnalyticsSnapshot,
  ComplaintTicket,
  Department,
  IssueCategory,
  PriorityLevel,
  TicketStatus,
} from '../types/complaint';
import { ALL_CATEGORIES, ALL_DEPARTMENTS } from '../services/routingEngine';
import { evaluateTicketSla } from '../services/slaEngine';
import { exportTicketsToCsv } from '../services/ticketService';
import { formatRelativeTime } from '../utils/formatters';
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/Badges';

interface AdminConsolePageProps {
  tickets: ComplaintTicket[];
  analytics: AnalyticsSnapshot;
  onSelectTicket: (ticket: ComplaintTicket) => void;
  onAdminUpdate: (
    ticketId: string,
    payload: {
      status?: TicketStatus;
      assignedDepartment?: Department;
      resolutionNotes?: string;
    }
  ) => void;
  onResetDemo: () => void;
}

export const AdminConsolePage: React.FC<AdminConsolePageProps> = ({
  tickets,
  analytics,
  onSelectTicket,
  onAdminUpdate,
  onResetDemo,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | IssueCategory>('All');
  const [deptFilter, setDeptFilter] = useState<'All' | Department>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | PriorityLevel>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TicketStatus>('All');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets
      .filter((t) => (categoryFilter === 'All' ? true : t.category === categoryFilter))
      .filter((t) => (deptFilter === 'All' ? true : t.assignedDepartment === deptFilter))
      .filter((t) => (priorityFilter === 'All' ? true : t.priorityLevel === priorityFilter))
      .filter((t) => (statusFilter === 'All' ? true : t.status === statusFilter))
      .filter((t) =>
        overdueOnly ? t.status !== 'Resolved' && evaluateTicketSla(t).isBreached : true
      )
      .filter((t) =>
        q
          ? t.id.toLowerCase().includes(q) ||
            t.title.toLowerCase().includes(q) ||
            t.location.toLowerCase().includes(q) ||
            t.reporterName.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => {
        if (a.status === 'Resolved' && b.status !== 'Resolved') return 1;
        if (a.status !== 'Resolved' && b.status === 'Resolved') return -1;
        return b.priorityScore - a.priorityScore;
      });
  }, [
    tickets,
    search,
    categoryFilter,
    deptFilter,
    priorityFilter,
    statusFilter,
    overdueOnly,
  ]);

  const urgentUnresolved = useMemo(
    () =>
      tickets
        .filter(
          (t) =>
            t.status !== 'Resolved' &&
            (t.priorityLevel === 'Critical' || evaluateTicketSla(t).isBreached)
        )
        .sort((a, b) => b.priorityScore - a.priorityScore),
    [tickets]
  );

  const handleDownloadCsv = () => {
    const csv = exportTicketsToCsv(filteredTickets);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'campuspulse-tickets.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearAllFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setDeptFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
    setOverdueOnly(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Administrator Ticket Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Filter campus complaints, override department routing, update ticket
            lifecycle status, and monitor urgent SLA breaches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV ({filteredTickets.length})
          </button>

          {confirmReset ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5">
              <span className="text-xs font-semibold text-rose-800">
                Reset to 10 demo tickets?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-white"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          )}
        </div>
      </div>

      {/* Live Status Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="text-[11px] font-semibold uppercase text-slate-500">Total</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{analytics.total}</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
          <p className="text-[11px] font-semibold uppercase text-amber-800">Pending</p>
          <p className="mt-1 text-xl font-extrabold text-amber-900">{analytics.pending}</p>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-3.5">
          <p className="text-[11px] font-semibold uppercase text-sky-800">In Progress</p>
          <p className="mt-1 text-xl font-extrabold text-sky-900">{analytics.inProgress}</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
          <p className="text-[11px] font-semibold uppercase text-emerald-800">Resolved</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-900">{analytics.resolved}</p>
        </div>
        <div className="col-span-2 rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 sm:col-span-1">
          <p className="text-[11px] font-semibold uppercase text-rose-800">Overdue SLA</p>
          <p className="mt-1 text-xl font-extrabold text-rose-900">{analytics.overdueCount}</p>
        </div>
      </div>

      {/* Urgent Unresolved Banner */}
      {urgentUnresolved.length > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
            <AlertOctagon className="h-4 w-4 text-rose-600" />
            Urgent Unresolved Issues Requiring Immediate Dispatch ({urgentUnresolved.length})
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {urgentUnresolved.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTicket(t)}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-2xs hover:border-rose-400"
              >
                <span className="font-mono-code text-rose-700">{t.id}</span>
                <span className="max-w-[220px] truncate">{t.title}</span>
                <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                  {t.priorityScore}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Filter Toolbar */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, title, location, reporter..."
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'All' | IssueCategory)
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) =>
              setDeptFilter(e.target.value as 'All' | Department)
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Departments</option>
            {ALL_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as 'All' | PriorityLevel)
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'All' | TicketStatus)
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={overdueOnly}
              onChange={(e) => setOverdueOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Show Overdue / SLA Breached Only
          </label>

          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
          >
            <FilterX className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      </div>

      {/* Ticket Table / Cards */}
      {filteredTickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <SlidersHorizontal className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-900">
            No tickets match your filters
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Clear active filters or reset demo records to view all campus tickets.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Ticket & Issue</th>
                  <th className="px-4 py-3">Priority & SLA</th>
                  <th className="px-4 py-3">Department Assignment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTickets.map((ticket) => {
                  const sla = evaluateTicketSla(ticket);
                  return (
                    <tr
                      key={ticket.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="max-w-xs px-4 py-3.5 align-top">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code font-bold text-blue-700">
                            {ticket.id}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-[11px] text-slate-500">
                            {formatRelativeTime(ticket.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 font-semibold text-slate-900">
                          {ticket.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {ticket.location} · {ticket.affectedStudents} affected
                        </p>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          <PriorityBadge
                            level={ticket.priorityLevel}
                            score={ticket.priorityScore}
                          />
                          <SlaBadge health={sla.health} label={sla.label} />
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <select
                          aria-label={`Department for ${ticket.id}`}
                          value={ticket.assignedDepartment}
                          onChange={(e) =>
                            onAdminUpdate(ticket.id, {
                              assignedDepartment: e.target.value as Department,
                            })
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                        >
                          {ALL_DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                        {ticket.isDepartmentOverridden && (
                          <p className="mt-1 text-[10px] font-semibold text-amber-700">
                            Overridden (auto: {ticket.autoRoutedDepartment})
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          <StatusBadge status={ticket.status} />
                          <select
                            aria-label={`Status for ${ticket.id}`}
                            value={ticket.status}
                            onChange={(e) =>
                              onAdminUpdate(ticket.id, {
                                status: e.target.value as TicketStatus,
                              })
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right align-top">
                        <button
                          type="button"
                          onClick={() => onSelectTicket(ticket)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                        >
                          Inspect / Notes
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
