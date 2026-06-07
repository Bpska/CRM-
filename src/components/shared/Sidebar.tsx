import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  UserCheck,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
  Building2,
  UserPlus,
  FolderOpen,
  Key,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/clients', label: 'Clients', icon: Briefcase },
  { to: '/admin/team-leaders', label: 'Team Leaders', icon: UserCheck },
  { to: '/admin/team-members', label: 'Team Members', icon: Users },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const leaderLinks = [
  { to: '/leader/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/leader/clients', label: 'My Clients', icon: Briefcase },
  { to: '/leader/team', label: 'My Team', icon: Users },
  { to: '/leader/assign-access', label: 'Assign Access', icon: Key },
];

const memberLinks = [
  { to: '/member/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/member/clients', label: 'My Clients', icon: Briefcase },
  { to: '/member/documents', label: 'Documents', icon: FolderOpen },
];

const roleLabels: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  TEAM_LEADER: 'Team Leader',
  TEAM_MEMBER: 'Team Member',
};

const Sidebar: React.FC = () => {
  const { currentUser, logout, role } = useAuth();
  const navigate = useNavigate();

  const links =
    role === 'SUPER_ADMIN'
      ? adminLinks
      : role === 'TEAM_LEADER'
      ? leaderLinks
      : memberLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = currentUser?.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <TrendingUp size={20} color="#fff" />
        </div>
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-name">LogiSaar</span>
          <span className="sidebar-logo-tagline">CRM Platform</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <span className="sidebar-section-label">Navigation</span>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} className="sidebar-icon" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer / User */}
      <div className="sidebar-footer">
        <div className="sidebar-user-card">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{currentUser?.name}</div>
            <div className="sidebar-user-role">{roleLabels[role || ''] || role}</div>
          </div>
          <button
            className="btn btn-ghost btn-icon"
            onClick={handleLogout}
            title="Logout"
            style={{ color: 'var(--gray-600)', padding: 6 }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
