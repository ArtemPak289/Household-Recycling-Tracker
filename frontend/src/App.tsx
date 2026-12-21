import { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LogEventModal } from './components/LogEventModal';
import { DashboardPage } from './pages/DashboardPage';
import { HouseholdsPage } from './pages/HouseholdsPage';
import { HouseholdDetailPage } from './pages/HouseholdDetailPage';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { RewardsPage } from './pages/RewardsPage';

export default function App() {
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [defaultHouseholdId, setDefaultHouseholdId] = useState<number | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const openLogEvent = useCallback((householdId?: number) => {
    setDefaultHouseholdId(householdId ?? null);
    setLogModalOpen(true);
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshVersion((v) => v + 1);
  }, []);

  return (
    <BrowserRouter>
      <Layout onOpenLogEvent={() => openLogEvent()}>
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                refreshVersion={refreshVersion}
                onOpenLogEvent={openLogEvent}
              />
            }
          />
          <Route
            path="/households"
            element={
              <HouseholdsPage
                refreshVersion={refreshVersion}
                onOpenLogEvent={openLogEvent}
              />
            }
          />
          <Route
            path="/households/:id"
            element={
              <HouseholdDetailPage
                refreshVersion={refreshVersion}
                onOpenLogEvent={openLogEvent}
                onDataChanged={triggerRefresh}
              />
            }
          />
          <Route
            path="/events"
            element={
              <ActivityLogPage
                refreshVersion={refreshVersion}
                onOpenLogEvent={openLogEvent}
                onDataChanged={triggerRefresh}
              />
            }
          />
          <Route
            path="/leaderboard"
            element={<LeaderboardPage refreshVersion={refreshVersion} />}
          />
          <Route
            path="/rewards"
            element={
              <RewardsPage
                refreshVersion={refreshVersion}
                onDataChanged={triggerRefresh}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>

      <LogEventModal
        open={logModalOpen}
        defaultHouseholdId={defaultHouseholdId}
        onClose={() => setLogModalOpen(false)}
        onLogged={triggerRefresh}
      />
    </BrowserRouter>
  );
}
