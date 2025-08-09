import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SwipePage } from './pages/SwipePage';
import { LikesPage } from './pages/LikesPage';
import { MapPage } from './pages/MapPage';
import { ProfilePage } from './pages/ProfilePage';
import { EditProfilePage } from './pages/EditProfilePage';
import { BottomNav } from './components/BottomNav';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageUsers } from './pages/admin/ManageUsers';
import { PremiumRequestsPage, VerificationRequestsPage, AppealsPage, BadgeRequestsPage } from './pages/admin/RequestsPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { TicketsPage } from './pages/admin/TicketsPage';
import { WelcomeScreen } from './components/WelcomeScreen';
import { tgReady } from './utils/telegram';
import { Spinner } from './components/Spinner';

const AppLayout: React.FC = () => (
  <div className="relative">
    <main className="pb-20 md:pb-0">
      <Outlet />
    </main>
    <BottomNav />
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (!profile) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, isAdmin, loading } = useAuth();
  if (loading) return <FullScreenSpinner />;
  if (!profile || !isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const FullScreenSpinner: React.FC = () => (
    <div className="w-screen h-screen flex items-center justify-center bg-slate-900">
        <Spinner />
    </div>
);


const AppRoutes: React.FC = () => {
  const [showWelcome, setShowWelcome] = useState(false);
  const { loading, profile } = useAuth();

  useEffect(() => {
    tgReady();
    if (!loading && profile) {
      const welcomeShown = localStorage.getItem('welcomeShown');
      if (!welcomeShown) {
        setShowWelcome(true);
      }
    }
  }, [loading, profile]);

  const handleWelcomeClose = () => {
    localStorage.setItem('welcomeShown', 'true');
    setShowWelcome(false);
  };

  if (loading) {
    return <FullScreenSpinner />;
  }

  return (
    <>
      {showWelcome && <WelcomeScreen onClose={handleWelcomeClose} />}
      <HashRouter>
        <Routes>
          <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<SwipePage />} />
            <Route path="likes" element={<LikesPage />} />
            <Route path="map" element={<MapPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="profile/edit" element={<EditProfilePage />} />
          </Route>
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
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
    </>
  );
};


const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    );
};

export default App;
