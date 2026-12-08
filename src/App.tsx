import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  ComplaintDraft,
  ComplaintTicket,
  Department,
  PageId,
  TicketStatus,
  UserRole,
} from './types/complaint';
import { computeAnalytics } from './services/analyticsEngine';
import {
  loadRoleFromStorage,
  loadTicketsFromStorage,
  resetDemoTickets,
  saveRoleToStorage,
  saveTicketsToStorage,
} from './services/storageService';
import {
  createComplaintTicket,
  updateTicketByAdmin,
  upvoteExistingTicket,
} from './services/ticketService';
import { AppLayout } from './components/AppLayout';
import { TicketDetailModal } from './components/TicketDetailModal';
import { DashboardPage } from './pages/DashboardPage';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { AdminConsolePage } from './pages/AdminConsolePage';
import { AboutPage } from './pages/AboutPage';

const AnalyticsPage = lazy(() =>
  import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);

export function App() {
  const [initialState] = useState(() => loadTicketsFromStorage());
  const [tickets, setTickets] = useState<ComplaintTicket[]>(initialState.tickets);
  const [recoveredNotice, setRecoveredNotice] = useState<boolean>(
    initialState.recoveredFromCorruption
  );
  const [role, setRole] = useState<UserRole>(() => loadRoleFromStorage());
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  useEffect(() => {
    saveTicketsToStorage(tickets);
  }, [tickets]);

  useEffect(() => {
    saveRoleToStorage(role);
  }, [role]);

  const analytics = useMemo(() => computeAnalytics(tickets), [tickets]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId]
  );

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === 'admin' && (activePage === 'report' || activePage === 'my-complaints')) {
      setActivePage('admin');
    } else if (nextRole === 'student' && activePage === 'admin') {
      setActivePage('dashboard');
    }
  };

  const handleCreateTicket = (draft: ComplaintDraft): ComplaintTicket => {
    const created = createComplaintTicket(draft, tickets);
    setTickets((prev) => [created, ...prev]);
    return created;
  };

  const handleUpvoteTicket = (ticketId: string, studentName = 'Aarav Sharma') => {
    setTickets((prev) => upvoteExistingTicket(prev, ticketId, studentName));
  };

  const handleAdminUpdate = (
    ticketId: string,
    payload: {
      status?: TicketStatus;
      assignedDepartment?: Department;
      resolutionNotes?: string;
    }
  ) => {
    setTickets((prev) => updateTicketByAdmin(prev, ticketId, payload));
  };

  const handleResetDemo = () => {
    const fresh = resetDemoTickets();
    setTickets(fresh);
    setSelectedTicketId(null);
  };

  return (
    <AppLayout
      role={role}
      activePage={activePage}
      overdueCount={analytics.overdueCount}
      pendingCount={analytics.pending}
      recoveredNotice={recoveredNotice}
      onDismissRecovered={() => setRecoveredNotice(false)}
      onRoleChange={handleRoleChange}
      onNavigate={setActivePage}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          role={role}
          tickets={tickets}
          analytics={analytics}
          onNavigate={setActivePage}
          onSelectTicket={(t) => setSelectedTicketId(t.id)}
        />
      )}

      {activePage === 'report' && (
        <ReportIssuePage
          existingTickets={tickets}
          onSubmitNew={handleCreateTicket}
          onJoinDuplicate={handleUpvoteTicket}
          onViewTicket={(t) => setSelectedTicketId(t.id)}
        />
      )}

      {activePage === 'my-complaints' && (
        <MyComplaintsPage
          tickets={tickets}
          onNavigate={setActivePage}
          onSelectTicket={(t) => setSelectedTicketId(t.id)}
          onUpvote={(id) => handleUpvoteTicket(id)}
        />
      )}

      {activePage === 'admin' && (
        <AdminConsolePage
          tickets={tickets}
          analytics={analytics}
          onSelectTicket={(t) => setSelectedTicketId(t.id)}
          onAdminUpdate={handleAdminUpdate}
          onResetDemo={handleResetDemo}
        />
      )}

      {activePage === 'analytics' && (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading analytics charts...
            </div>
          }
        >
          <AnalyticsPage analytics={analytics} />
        </Suspense>
      )}

      {activePage === 'about' && <AboutPage />}

      <TicketDetailModal
        key={selectedTicket?.id ?? 'none'}
        ticket={selectedTicket}
        role={role}
        onClose={() => setSelectedTicketId(null)}
        onUpvote={(id) => handleUpvoteTicket(id)}
        onAdminUpdate={handleAdminUpdate}
      />
    </AppLayout>
  );
}

export default App;
