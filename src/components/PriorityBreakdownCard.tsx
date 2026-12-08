import React from 'react';
import { Cpu, Sparkles } from 'lucide-react';
import { PriorityAssessment } from '../types/complaint';
import { PriorityBadge } from './Badges';

interface PriorityBreakdownCardProps {
  assessment: PriorityAssessment;
  compact?: boolean;
}

export const PriorityBreakdownCard: React.FC<PriorityBreakdownCardProps> = ({
  assessment,
  compact = false,
}) => {
  const barColors: Record<PriorityAssessment['level'], string> = {
    Critical: 'bg-rose-600',
    High: 'bg-amber-500',
    Medium: 'bg-blue-600',
    Low: 'bg-slate-500',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Rule-Based Triage Score
            </p>
            <p className="text-sm font-bold text-slate-900">
              {assessment.score} / 100
            </p>
          </div>
        </div>
        <PriorityBadge level={assessment.level} score={assessment.score} />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-600">
        {assessment.explanation}
      </p>

      {assessment.matchedKeywords.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700">
            <Sparkles className="h-3 w-3" /> Hazard Triggers:
          </span>
          {assessment.matchedKeywords.map((kw) => (
            <span
              key={kw}
              className="rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-medium text-rose-700 ring-1 ring-rose-200"
            >
              {kw}
            </span>
          ))}
        </div>
      )}

      <div className={`mt-4 space-y-2.5 ${compact ? 'text-xs' : 'text-xs'}`}>
        {assessment.factors.map((factor) => {
          const pct = Math.min(
            100,
            Math.round((factor.points / Math.max(1, factor.maxPoints)) * 100)
          );
          return (
            <div key={factor.key}>
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-medium">{factor.label}</span>
                <span className="font-mono-code font-semibold text-slate-900">
                  +{factor.points}{' '}
                  <span className="text-slate-400">/ {factor.maxPoints}</span>
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColors[assessment.level]}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {!compact && (
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {factor.reason}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
