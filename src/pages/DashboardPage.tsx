import React from 'react';
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Clock,
  FilePlus2,
  Flame,
  MapPin,
  ShieldAlert,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  AnalyticsSnapshot,
  ComplaintTicket,
  PageId,
  UserRole,
} from '../types/complaint';
import { evaluateTicketSla } from '../services/slaEngine';
import { formatDurationHours, formatRelativeTime } from '../utils/formatters';
import { PriorityBadge, SlaBadge, StatusBadge } from '../components/Badges';
import { StatCard } from '../components/StatCard';

interface DashboardPageProps {
  role: UserRole;
  tickets: ComplaintTicket[];
  analytics: AnalyticsSnapshot;
  onNavigate: (page: PageId) => void;
  onSelectTicket: (ticket: ComplaintTicket) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  role,
  tickets,
  analytics,
  onNavigate,
  onSelectTicket,
}) => {
  const urgentTickets = [...tickets]
    .filter((t) => t.status !== 'Resolved')
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 5);

  const recentActivity = [...tickets]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .slice(0, 5);

  const myTickets = tickets.filter((t) => t.reporterId === 'student-aarav');
  const myOpenCount = myTickets.filter((t) => t.status !== 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-slate-950 via-blue-950 to-blue-900 p-6 text-white shadow-md sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-200 ring-1 ring-blue-400/30">
              <Zap className="h-3.5 w-3.5 text-blue-300" />
              {role === 'admin'
                ? 'Administrator Operations Command'
                : 'Student Campus Maintenance Portal'}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {role === 'admin'
                ? 'CampusPulse AI Triage & SLA Command Center'
                : 'Report Campus Issues. Track Every Resolution Transparently.'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-blue-100/90">
              {role === 'admin'
                ? `Monitoring ${analytics.total} campus tickets across 6 maintenance departments. ${analytics.overdueCount} unresolved ticket${analytics.overdueCount === 1 ? ' is' : 's are'} currently past SLA and prioritized for immediate dispatch.`
                : 'Every submission is automatically scored from 0–100 using deterministic safety, impact, and recurrence rules, routed to the right department, and checked for duplicates.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {role === 'student' ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-400"
                >
                  <FilePlus2 className="h-4 w-4" />
                  Report New Issue
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('my-complaints')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
                >
                  My Complaints ({myTickets.length})
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-400"
                >
                  Open Admin Console
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
                >
                  View Analytics
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Campus Tickets"
          value={analytics.total}
          sublabel={
            role === 'student'
              ? `${myTickets.length} submitted by you (${myOpenCount} active)`
              : `${analytics.pending} pending · ${analytics.inProgress} in progress`
          }
          icon={TrendingUp}
          tone="navy"
          onClick={() => onNavigate(role === 'admin' ? 'admin' : 'my-complaints')}
        />
        <StatCard
          label="Critical & High Priority"
          value={analytics.criticalAndHighCount}
          sublabel={`${analytics.criticalCount} critical safety · ${analytics.highCount} high`}
          icon={Flame}
          tone="rose"
          onClick={() => onNavigate('admin')}
        />
        <StatCard
          label="SLA Overdue Alerts"
          value={analytics.overdueCount}
          sublabel={
            analytics.overdueCount > 0
              ? 'Open tickets exceeding target window'
              : 'All open tickets within SLA'
          }
          icon={AlertOctagon}
          tone={analytics.overdueCount > 0 ? 'amber' : 'emerald'}
          onClick={() => onNavigate('admin')}
        />
        <StatCard
          label="Resolved & Avg Speed"
          value={`${analytics.resolved} (${formatDurationHours(analytics.avgResolutionHours)})`}
          sublabel={
            analytics.overallSlaComplianceRate !== null
              ? `${analytics.overallSlaComplianceRate}% SLA compliance rate`
              : 'No resolved tickets yet'
          }
          icon={CheckCircle2}
          tone="emerald"
          onClick={() => onNavigate('analytics')}
        />
      </section>

      {/* Two-Column Action & Hotspots */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Urgent Queue */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-rose-600" />
              <h2 className="text-base font-bold text-slate-900">
                Priority Escalation Queue
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Manage all →
            </button>
          </div>

          {urgentTickets.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              All campus complaints are currently resolved.
            </div>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {urgentTickets.map((ticket) => {
                const sla = evaluateTicketSla(ticket);
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => onSelectTicket(ticket)}
                    className="flex w-full flex-col gap-2 py-3 text-left transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code text-xs font-semibold text-slate-500">
                          {ticket.id}
                        </span>
                        <PriorityBadge
                          level={ticket.priorityLevel}
                          score={ticket.priorityScore}
                        />
                        <SlaBadge health={sla.health} label={sla.label} />
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                        {ticket.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {ticket.location} · {ticket.assignedDepartment}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge status={ticket.status} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Location Hotspots & Recent Feed */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Campus Location Hotspots
                </h2>
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                Live density
              </span>
            </div>

            {analytics.hotspots.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No location data recorded yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {analytics.hotspots.map((spot) => (
                  <li
                    key={spot.location}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {spot.location}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {spot.unresolved} unresolved of {spot.total} total
                      </p>
                    </div>
                    <span className="font-mono-code shrink-0 rounded-md bg-white px-2 py-1 text-xs font-bold text-slate-800 ring-1 ring-slate-200">
                      Max {spot.highestScore}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Clock className="h-5 w-5 text-slate-600" />
              <h2 className="text-base font-bold text-slate-900">
                Recent Ticket Updates
              </h2>
            </div>
            <ul className="mt-3 space-y-2.5">
              {recentActivity.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTicket(t)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg p-1.5 text-left transition hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        <span className="font-mono-code text-blue-700">
                          {t.id}
                        </span>{' '}
                        · {t.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {t.assignedDepartment} · {formatRelativeTime(t.updatedAt)}
                      </p>
                    </div>
                    <StatusBadge status={t.status} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
