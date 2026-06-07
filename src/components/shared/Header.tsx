import React from 'react';
import { Bell, HelpCircle, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const initials = currentUser?.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div>
        <div className="header-title">{title}</div>
        {subtitle && <div className="header-subtitle">{subtitle}</div>}
      </div>
      <div className="header-actions">
        <button className="btn btn-ghost btn-icon" title="Notifications">
          <Bell size={18} />
        </button>
        <button className="btn btn-ghost btn-icon" title="Help">
          <HelpCircle size={18} />
        </button>
        <div
          className="header-avatar"
          title={`Logout ${currentUser?.name}`}
          onClick={handleLogout}
        >
          {initials}
        </div>
      </div>
    </header>
  );
};

export default Header;
