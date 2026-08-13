import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useApp } from './lib/store';
import { AiOrb } from './components/ui';
import Shell from './components/shell';

import Onboarding from './pages/Onboarding';
import Today from './pages/Today';
import Chat from './pages/Chat';
import Time from './pages/Time';
import DayPlan from './pages/DayPlan';
import WeekPlan from './pages/WeekPlan';
import Goals from './pages/Goals';
import NewGoal from './pages/NewGoal';
import GoalDetail from './pages/GoalDetail';
import Reminders from './pages/Reminders';
import ReminderDetail from './pages/ReminderDetail';
import Inbox from './pages/Inbox';
import FragmentDetail from './pages/FragmentDetail';
import Search from './pages/Search';
import Memory from './pages/Memory';
import MemoryTimeline from './pages/MemoryTimeline';
import Persons from './pages/Persons';
import PersonDetail from './pages/PersonDetail';
import Learning from './pages/Learning';
import LearningDetail from './pages/LearningDetail';
import Solve from './pages/Solve';
import NewSolve from './pages/NewSolve';
import SolveDetail from './pages/SolveDetail';
import Experts from './pages/Experts';
import ExpertDetail from './pages/ExpertDetail';
import Health from './pages/Health';
import Meditation from './pages/Meditation';
import MeditationPlay from './pages/MeditationPlay';
import Reports from './pages/Reports';
import Me from './pages/Me';
import Profile from './pages/Profile';
import MemoryManage from './pages/MemoryManage';
import Privacy from './pages/Privacy';
import Devices from './pages/Devices';
import NotificationsSettings from './pages/NotificationsSettings';
import Subscription from './pages/Subscription';
import DataExport from './pages/DataExport';
import ExploreSettings from './pages/ExploreSettings';
import Journal from './pages/Journal';

function Splash() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-bg">
      <AiOrb size={96} className="animate-breathe" />
      <p className="text-muted text-[14px] animate-pulse-soft">正在为你准备今天的安排…</p>
    </div>
  );
}

function RequireOnboard({ children }: { children: React.ReactNode }) {
  const { onboarded, loading } = useApp();
  const loc = useLocation();
  if (loading) return <Splash />;
  if (!onboarded) return <Navigate to="/onboarding" state={{ from: loc }} replace />;
  return <>{children}</>;
}

export default function App() {
  const load = useApp((s) => s.load);
  useEffect(() => { load(); }, [load]);

  return (
    <Routes>
      <Route path="/onboarding" element={<Onboarding />} />
      <Route
        element={
          <RequireOnboard>
            <Shell />
          </RequireOnboard>
        }
      >
        <Route path="/" element={<Today />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/time" element={<Time />} />
        <Route path="/time/day" element={<DayPlan />} />
        <Route path="/time/week" element={<WeekPlan />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/goals/new" element={<NewGoal />} />
        <Route path="/goals/:id" element={<GoalDetail />} />
        <Route path="/reminders" element={<Reminders />} />
        <Route path="/reminders/:id" element={<ReminderDetail />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/inbox/:id" element={<FragmentDetail />} />
        <Route path="/search" element={<Search />} />
        <Route path="/memory" element={<Memory />} />
        <Route path="/memory/timeline" element={<MemoryTimeline />} />
        <Route path="/persons" element={<Persons />} />
        <Route path="/persons/:id" element={<PersonDetail />} />
        <Route path="/learning" element={<Learning />} />
        <Route path="/learning/:id" element={<LearningDetail />} />
        <Route path="/solve" element={<Solve />} />
        <Route path="/solve/new" element={<NewSolve />} />
        <Route path="/solve/:id" element={<SolveDetail />} />
        <Route path="/experts" element={<Experts />} />
        <Route path="/experts/:id" element={<ExpertDetail />} />
        <Route path="/health" element={<Health />} />
        <Route path="/meditation" element={<Meditation />} />
        <Route path="/meditation/:id" element={<MeditationPlay />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/me" element={<Me />} />
        <Route path="/me/profile" element={<Profile />} />
        <Route path="/me/memory" element={<MemoryManage />} />
        <Route path="/me/privacy" element={<Privacy />} />
        <Route path="/me/devices" element={<Devices />} />
        <Route path="/me/notifications" element={<NotificationsSettings />} />
        <Route path="/me/subscription" element={<Subscription />} />
        <Route path="/me/data" element={<DataExport />} />
        <Route path="/me/explore" element={<ExploreSettings />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
