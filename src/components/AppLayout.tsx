import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  ClipboardList,
  Database,
  FilePlus2,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Shield,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PageId, UserRole } from '../types/complaint';

interface AppLayoutProps {
  role: UserRole;
  activePage: PageId;
  overdueCount: number;
  pendingCount: number;
  recoveredNotice: boolean;
  onDismissRecovered: () => void;
  onRoleChange: (role: UserRole) => void;
  onNavigate: (page: PageId) => void;
  children: React.ReactNode;
}

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeTone?: 'rose' | 'blue';
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  role,
  activePage,
  overdueCount,
  pendingCount,
  recoveredNotice,
  onDismissRecovered,
  onRoleChange,
  onNavigate,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'report', label: 'Report Issue', icon: FilePlus2 },
    { id: 'my-complaints', label: 'My Complaints', icon: ClipboardList },
    {
      id: 'admin',
      label: 'Admin Console',
      icon: SlidersHorizontal,
      badge: overdueCount > 0 ? overdueCount : pendingCount > 0 ? pendingCount : undefined,
      badgeTone: overdueCount > 0 ? 'rose' : 'blue',
    },
    { id: 'analytics', label: 'Analytics & SLA', icon: BarChart3 },
    { id: 'about', label: 'How It Works', icon: BookOpen },
  ];

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-white">
                CampusPulse <span className="text-blue-400">AI</span>
              </div>
              <div className="text-[11px] font-medium text-slate-400">
                Smart Campus Ops & SLA
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pt-4">
          <div className="rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-2 text-[11px] text-slate-300">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-blue-300">Active Persona</span>
              <span className="rounded bg-blue-950 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300 ring-1 ring-blue-800">
                {role === 'admin' ? 'Admin' : 'Student'}
              </span>
            </div>
            <p className="mt-1 font-medium text-white">
              {role === 'admin' ? 'Campus Operations Lead' : 'Aarav Sharma · B.Tech'}
            </p>
          </div>
        </div>

        <nav className="mt-4 flex-1 space-y-1 px-3" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      item.badgeTone === 'rose'
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-800 text-blue-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="rounded-xl bg-slate-900/90 p-3 text-[11px] leading-relaxed text-slate-400">
            <div className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Database className="h-3.5 w-3.5 text-blue-400" />
              Local Demo Persistence
            </div>
            <p className="mt-1">
              Rule-based triage engine + browser{' '}
              <code className="text-slate-200">localStorage</code>. No external
              LLM or production database connected.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                    Campus Environment
                  </span>
                  <span className="hidden rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 ring-1 ring-blue-200 sm:inline-block">
                    Deterministic Rule Engine
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Real-time prioritisation, department routing & SLA analytics
                </p>
              </div>
            </div>

            {/* Judge Demo Role Switcher */}
            <div
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1"
              role="group"
              aria-label="Demo Role Switcher"
            >
              <button
                type="button"
                onClick={() => onRoleChange('student')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  role === 'student'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                Student View
              </button>
              <button
                type="button"
                onClick={() => onRoleChange('admin')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  role === 'admin'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                Admin View
              </button>
            </div>
          </div>
        </header>

        {recoveredNotice && (
          <div className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:mx-6">
            <span>
              Corrupted or incompatible local browser data was safely detected and
              restored to clean demo records.
            </span>
            <button
              type="button"
              onClick={onDismissRecovered}
              className="font-semibold underline hover:text-amber-950"
            >
              Dismiss
            </button>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
