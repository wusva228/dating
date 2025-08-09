import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Outlet } from 'react-router-dom';
import { ApiProvider } from './contexts/ApiContext';
import { SwipePage } from './pages/SwipePage';
import { LikesPage } from './pages/LikesPage';
import { MapPage } from './pages/MapPage';
import { ProfilePage } from './pages/ProfilePage';
import { BottomNav } from './components/BottomNav';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageUsers } from './pages/admin/ManageUsers';
import { PremiumRequestsPage, VerificationRequestsPage, AppealsPage, BadgeRequestsPage } from './pages/admin/RequestsPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { TicketsPage } from './pages/admin/TicketsPage';
import { WelcomeScreen } from './components/WelcomeScreen';
import { tgReady } from './utils/telegram';

const AppLayout: React.FC = () => (
  <div className="relative">
    <main className="pb-20 md:pb-0">
      <Outlet />
    </main>
    <BottomNav />
  </div>
);

const App: React.FC = () => {
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    tgReady();
    const welcomeShown = localStorage.getItem('welcomeShown');
    if (!welcomeShown) {
      setShowWelcome(true);
    }
  }, []);

  const handleWelcomeClose = () => {
    localStorage.setItem('welcomeShown', 'true');
    setShowWelcome(false);
  };

  return (
    <ApiProvider>
      {showWelcome && <WelcomeScreen onClose={handleWelcomeClose} />}
      <HashRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<SwipePage />} />
            <Route path="likes" element={<LikesPage />} />
            <Route path="map" element={<MapPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="verification" element={<VerificationRequestsPage />} />
            <Route path="premium" element={<PremiumRequestsPage />} />
            <Route path="badges" element={<BadgeRequestsPage />} />
            <Route path="appeals" element={<AppealsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="tickets" element={<TicketsPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </ApiProvider>
  );
};

export default App;
