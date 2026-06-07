import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, Role } from '../types';
import { mockUsers, mockCredentials } from '../data/mockData';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  role: Role | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const login = (email: string, password: string): { success: boolean; error?: string } => {
    const cred = mockCredentials[email];
    if (!cred) return { success: false, error: 'Invalid email or password.' };
    if (cred.password !== password) return { success: false, error: 'Invalid email or password.' };
    const user = mockUsers.find((u) => u.id === cred.userId);
    if (!user) return { success: false, error: 'User not found.' };
    if (!user.isActive) return { success: false, error: 'Account is deactivated. Contact admin.' };
    setCurrentUser(user);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        login,
        logout,
        role: currentUser?.role || null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
