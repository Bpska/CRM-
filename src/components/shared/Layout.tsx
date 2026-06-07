import React, { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Toast from './Toast';

interface LayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ title, subtitle, children }) => {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header title={title} subtitle={subtitle} />
        <main className="page-content fade-in">{children}</main>
      </div>
      <Toast />
    </div>
  );
};

export default Layout;
