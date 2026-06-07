import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CRMProvider } from './context/CRMContext';

// Pages
import LoginPage from './pages/LoginPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminClients from './pages/admin/AdminClients';
import AdminTeamLeaders from './pages/admin/AdminTeamLeaders';
import AdminTeamMembers from './pages/admin/AdminTeamMembers';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';
import AdminSettings from './pages/admin/AdminSettings';

// Leader Pages
import LeaderDashboard from './pages/leader/LeaderDashboard';
import LeaderClients from './pages/leader/LeaderClients';
import LeaderTeam from './pages/leader/LeaderTeam';
import LeaderAssignAccess from './pages/leader/LeaderAssignAccess';

// Member Pages
import MemberDashboard from './pages/member/MemberDashboard';
import MemberClients from './pages/member/MemberClients';
import MemberDocuments from './pages/member/MemberDocuments';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: string[] }) => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(role || '')) {
    // Redirect to correct dashboard
    if (role === 'SUPER_ADMIN') return <Navigate to="/admin/dashboard" replace />;
    if (role === 'TEAM_LEADER') return <Navigate to="/leader/dashboard" replace />;
    if (role === 'TEAM_MEMBER') return <Navigate to="/member/dashboard" replace />;
  }

  return <>{children}</>;
};

// Root redirect
const RootRedirect = () => {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role === 'SUPER_ADMIN') return <Navigate to="/admin/dashboard" replace />;
  if (role === 'TEAM_LEADER') return <Navigate to="/leader/dashboard" replace />;
  return <Navigate to="/member/dashboard" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Root */}
      <Route path="/" element={<RootRedirect />} />

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />

      {/* Super Admin Routes */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminDashboard /></ProtectedRoute>
      } />
      <Route path="/admin/clients" element={
        <ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminClients /></ProtectedRoute>
      } />
      <Route path="/admin/team-leaders" element={
        <ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminTeamLeaders /></ProtectedRoute>
      } />
      <Route path="/admin/team-members" element={
        <ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminTeamMembers /></ProtectedRoute>
      } />
      <Route path="/admin/audit-logs" element={
        <ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminAuditLogs /></ProtectedRoute>
      } />
      <Route path="/admin/settings" element={
        <ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminSettings /></ProtectedRoute>
      } />

      {/* Team Leader Routes */}
      <Route path="/leader/dashboard" element={
        <ProtectedRoute allowedRoles={['TEAM_LEADER']}><LeaderDashboard /></ProtectedRoute>
      } />
      <Route path="/leader/clients" element={
        <ProtectedRoute allowedRoles={['TEAM_LEADER']}><LeaderClients /></ProtectedRoute>
      } />
      <Route path="/leader/team" element={
        <ProtectedRoute allowedRoles={['TEAM_LEADER']}><LeaderTeam /></ProtectedRoute>
      } />
      <Route path="/leader/assign-access" element={
        <ProtectedRoute allowedRoles={['TEAM_LEADER']}><LeaderAssignAccess /></ProtectedRoute>
      } />

      {/* Team Member Routes */}
      <Route path="/member/dashboard" element={
        <ProtectedRoute allowedRoles={['TEAM_MEMBER']}><MemberDashboard /></ProtectedRoute>
      } />
      <Route path="/member/clients" element={
        <ProtectedRoute allowedRoles={['TEAM_MEMBER']}><MemberClients /></ProtectedRoute>
      } />
      <Route path="/member/documents" element={
        <ProtectedRoute allowedRoles={['TEAM_MEMBER']}><MemberDocuments /></ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CRMProvider>
          <AppRoutes />
        </CRMProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
