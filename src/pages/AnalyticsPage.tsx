import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  MapPin,
} from 'lucide-react';
import { AnalyticsSnapshot } from '../types/complaint';
import { formatDurationHours } from '../utils/formatters';
import { StatCard } from '../components/StatCard';

interface AnalyticsPageProps {
  analytics: AnalyticsSnapshot;
}

const CATEGORY_COLORS = [
  '#2563EB',
  '#0F172A',
  '#0284C7',
  '#F59E0B',
  '#E11D48',
  '#10B981',
];

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ analytics }) => {
  const deptChartData = analytics.byDepartment.map((d) => ({
    name: d.department.replace(' Department', ''),
    Pending: d.pending,
    'In Progress': d.inProgress,
    Resolved: d.resolved,
  }));

  const categoryChartData = analytics.byCategory.map((c) => ({
    name: c.category.split(' / ')[0],
    Total: c.count,
    'Critical / High': c.criticalOrHigh,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Dynamic Campus Analytics & Department SLA
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          100% live metrics computed directly from current ticket records.
          Every submission, upvote, or status change updates these charts
          immediately.
        </p>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Complaints"
          value={analytics.total}
          sublabel={`${analytics.pending} pending · ${analytics.inProgress} in progress`}
          icon={Layers}
          tone="navy"
        />
        <StatCard
          label="Resolved Tickets"
          value={analytics.resolved}
          sublabel={
            analytics.total > 0
              ? `${Math.round((analytics.resolved / analytics.total) * 100)}% completion rate`
              : 'No complaints recorded'
          }
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Critical & High Share"
          value={analytics.criticalAndHighCount}
          sublabel={`${analytics.criticalCount} critical · ${analytics.highCount} high priority`}
          icon={Flame}
          tone="rose"
        />
        <StatCard
          label="Avg Resolution Time"
          value={formatDurationHours(analytics.avgResolutionHours)}
          sublabel={
            analytics.overallSlaComplianceRate !== null
              ? `${analytics.overallSlaComplianceRate}% met SLA target`
              : 'Resolve a ticket to compute'
          }
          icon={Clock}
          tone="blue"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">
            Complaints by Department (Workload & Resolution)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Stacked view of Pending, In Progress, and Resolved tickets per
            department.
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deptChartData}
                margin={{ top: 10, right: 16, left: -16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Pending" stackId="a" fill="#F59E0B" radius={[0, 0, 0, 0]} />
                <Bar dataKey="In Progress" stackId="a" fill="#0284C7" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Resolved" stackId="a" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            Complaints by Category
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribution of issues across campus infrastructure categories.
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                layout="vertical"
                margin={{ top: 6, right: 18, left: 10, bottom: 6 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={95}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Total" radius={[0, 6, 6, 0]}>
                  {categoryChartData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Priority Distribution & Hotspots */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              Department Resolution Performance & SLA Table
            </h2>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="px-3 py-2.5">Total</th>
                  <th className="px-3 py-2.5">Pending</th>
                  <th className="px-3 py-2.5">In Progress</th>
                  <th className="px-3 py-2.5">Resolved</th>
                  <th className="px-3 py-2.5">Overdue Open</th>
                  <th className="px-3 py-2.5">Avg Speed</th>
                  <th className="pl-3 py-2.5 text-right">SLA Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.byDepartment.map((dept) => (
                  <tr key={dept.department}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      {dept.department}
                    </td>
                    <td className="px-3 py-3 font-mono-code font-bold text-slate-800">
                      {dept.total}
                    </td>
                    <td className="px-3 py-3 text-amber-700 font-semibold">
                      {dept.pending}
                    </td>
                    <td className="px-3 py-3 text-sky-700 font-semibold">
                      {dept.inProgress}
                    </td>
                    <td className="px-3 py-3 text-emerald-700 font-semibold">
                      {dept.resolved}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`font-mono-code rounded px-1.5 py-0.5 font-semibold ${
                          dept.overdueOpen > 0
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {dept.overdueOpen}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-medium text-slate-700">
                      {formatDurationHours(dept.avgResolutionHours)}
                    </td>
                    <td className="pl-3 py-3 text-right">
                      {dept.slaComplianceRate !== null ? (
                        <span
                          className={`font-mono-code rounded-full px-2.5 py-0.5 font-bold ${
                            dept.slaComplianceRate >= 75
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {dept.slaComplianceRate}%
                        </span>
                      ) : (
                        <span className="text-slate-400">No resolved</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <MapPin className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900">
              Priority & Hotspot Summary
            </h2>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {analytics.byPriority.map((p) => (
              <div
                key={p.level}
                className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
              >
                <p className="text-[11px] font-semibold uppercase text-slate-500">
                  {p.level}
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">
                  {p.count}
                </p>
              </div>
            ))}
          </div>

          <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Top Recurring Locations
          </h3>
          <ul className="mt-2 space-y-2">
            {analytics.hotspots.map((spot) => (
              <li
                key={spot.location}
                className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 text-xs"
              >
                <span className="truncate pr-2 font-medium text-slate-800">
                  {spot.location}
                </span>
                <span className="font-mono-code shrink-0 font-bold text-blue-700">
                  {spot.total}x
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
