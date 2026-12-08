import React from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Clock,
  CopyCheck,
  Cpu,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORY_TO_DEPARTMENT } from '../services/routingEngine';
import { SLA_HOURS_BY_PRIORITY } from '../services/slaEngine';

export const AboutPage: React.FC = () => {
  const routingEntries = Object.entries(CATEGORY_TO_DEPARTMENT);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          <Cpu className="h-3.5 w-3.5" />
          Architecture & Decision Methodology
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
          How CampusPulse AI Works
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          CampusPulse AI solves campus maintenance fragmentation by combining a{' '}
          <strong>transparent deterministic rule-based triage engine</strong>,
          automated department routing, token-based duplicate detection with
          crowd escalation, and live SLA monitoring. Every priority score and
          routing choice is fully explainable—no black-box AI claims.
        </p>
      </section>

      {/* Honest Transparency Notice */}
      <section className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-950">
        <Database className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
        <div>
          <h2 className="font-bold">
            Demonstration Mode & Responsible Implementation Notice
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-blue-900">
            This application runs a deterministic client-side decision engine
            (zero external generative LLM APIs or hidden secrets) and persists
            complaints in browser <code className="font-semibold">localStorage</code>{' '}
            for hackathon demonstration. It is not a multi-user production server
            database; administrators can export CSV reports or reset demo data
            at any time.
          </p>
        </div>
      </section>

      {/* 3 Pillars */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            1. 0–100 Prioritisation Engine
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Evaluates six explicit weighted signals:
          </p>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
            <li>• <strong>Category Risk (0–24):</strong> Safety & electrical rank highest</li>
            <li>• <strong>Reported Severity (4–22):</strong> Low to Emergency</li>
            <li>• <strong>Safety Keywords (0–28):</strong> Live wire, spark, fire, gas leak, flooding</li>
            <li>• <strong>Affected Students (2–13):</strong> Tiered campus impact</li>
            <li>• <strong>Location Recurrence (0–7):</strong> Repeat hotspot bonus</li>
            <li>• <strong>Unresolved Age (0–10):</strong> Automatic aging escalation</li>
          </ul>
          <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
            <strong>Safety Floor:</strong> Life-safety hazard keywords trigger a
            minimum score of 80 (Critical) even if severity was under-reported.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ArrowRightLeft className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            2. Automated Routing & Co-Alerts
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Every ticket is routed immediately to its specialist department, with
            automatic Security Co-Alerts when hazard terms appear:
          </p>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
            {routingEntries.map(([cat, dept]) => (
              <li key={cat} className="flex items-center justify-between gap-2">
                <span className="text-slate-600">{cat}</span>
                <span className="font-semibold text-slate-900">→ {dept}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
            Admins can manually override departments at any time with full audit
            logging.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <CopyCheck className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900">
            3. Duplicate Check & SLA Windows
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Prevents duplicate ticket spam by matching category (35%), campus
            location/building (30%), and stop-word-filtered Jaccard text overlap
            (35%) against unresolved complaints.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Students can click <strong>Join Existing Ticket (+1 Affected)</strong>{' '}
            to boost priority rather than creating clutter, or still submit
            separately.
          </p>
          <div className="mt-3 space-y-1.5 rounded-lg bg-slate-50 p-3 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Clock className="h-3.5 w-3.5 text-blue-600" /> SLA Targets
            </div>
            {Object.entries(SLA_HOURS_BY_PRIORITY).map(([lvl, hrs]) => (
              <div key={lvl} className="flex justify-between text-slate-600">
                <span>{lvl} Priority</span>
                <span className="font-mono-code font-semibold text-slate-900">
                  {hrs}h target
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 shadow-xs">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
        <span>
          <strong>Built for Competition Readiness:</strong> Strict TypeScript
          models, XSS-safe React rendering, corrupted-storage recovery,
          responsive mobile/desktop UI, and automated Vitest unit tests covering
          every decision engine.
        </span>
      </section>
    </div>
  );
};
