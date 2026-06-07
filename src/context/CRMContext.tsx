import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, Client, ClientAssignment, MemberAccess, AuditLog, ToastMessage, Role } from '../types';
import {
  mockUsers as initUsers,
  mockClients as initClients,
  mockAssignments as initAssignments,
  mockAuditLogs as initLogs,
} from '../data/mockData';

interface CRMContextType {
  // Data
  users: User[];
  clients: Client[];
  assignments: ClientAssignment[];
  auditLogs: AuditLog[];
  toasts: ToastMessage[];

  // Toast
  addToast: (type: ToastMessage['type'], message: string) => void;
  removeToast: (id: string) => void;

  // Users
  createUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  deactivateUser: (id: string) => void;
  activateUser: (id: string) => void;

  // Clients
  createClient: (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;

  // Assignments
  assignClientToLeader: (clientId: string, leaderId: string, adminId: string, adminName: string) => void;
  grantMemberAccess: (assignmentId: string, memberId: string, access: Omit<MemberAccess, 'id' | 'assignmentId' | 'memberId'>, leaderId: string, leaderName: string) => void;
  revokeMemberAccess: (assignmentId: string, memberId: string, leaderId: string, leaderName: string) => void;
  updateMemberAccess: (assignmentId: string, memberId: string, updates: Partial<MemberAccess>) => void;

  // Helpers
  getClientsForRole: (userId: string, role: Role) => Client[];
  getMembersForLeader: (leaderId: string) => User[];
  getAssignmentForClient: (clientId: string) => ClientAssignment | undefined;
  getMemberAccessForClient: (clientId: string, memberId: string) => MemberAccess | undefined;
}

const CRMContext = createContext<CRMContextType | null>(null);

const genId = () => `id-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const CRMProvider = ({ children }: { children: ReactNode }) => {
  const [users, setUsers] = useState<User[]>(initUsers);
  const [clients, setClients] = useState<Client[]>(initClients);
  const [assignments, setAssignments] = useState<ClientAssignment[]>(initAssignments);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initLogs);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: ToastMessage['type'], message: string) => {
    const id = genId();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addLog = (userId: string, userName: string, action: string, entity: string, entityId: string, details?: string) => {
    setAuditLogs((prev) => [
      {
        id: genId(),
        userId,
        userName,
        action,
        entity,
        entityId,
        details,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  // Users
  const createUser = (user: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = { ...user, id: genId(), createdAt: new Date().toISOString() };
    setUsers((prev) => [...prev, newUser]);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)));
  };

  const deleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const deactivateUser = (id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isActive: false } : u)));
  };

  const activateUser = (id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isActive: true } : u)));
  };

  // Clients
  const createClient = (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newClient: Client = {
      ...client,
      id: genId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setClients((prev) => [...prev, newClient]);
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c))
    );
  };

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
    setAssignments((prev) => prev.filter((a) => a.clientId !== id));
  };

  // Assignments
  const assignClientToLeader = (clientId: string, leaderId: string, adminId: string, adminName: string) => {
    if (!leaderId) {
      // Unassign: remove client assignment from assignments state
      setAssignments((prev) => prev.filter((a) => a.clientId !== clientId));
      updateClient(clientId, { assignedLeaderId: undefined });
      const client = clients.find((c) => c.id === clientId);
      addLog(adminId, adminName, 'UNASSIGN', 'ClientAssignment', clientId, `Unassigned client ${client?.companyName}`);
      addToast('info', `Client unassigned successfully.`);
      return;
    }

    const existing = assignments.find((a) => a.clientId === clientId);
    if (existing) {
      setAssignments((prev) =>
        prev.map((a) => (a.clientId === clientId ? { ...a, userId: leaderId, assignedAt: new Date().toISOString() } : a))
      );
    } else {
      setAssignments((prev) => [
        ...prev,
        { id: genId(), clientId, userId: leaderId, assignedAt: new Date().toISOString(), memberAccess: [] },
      ]);
    }
    const leader = users.find((u) => u.id === leaderId);
    const client = clients.find((c) => c.id === clientId);
    updateClient(clientId, { assignedLeaderId: leaderId });
    addLog(adminId, adminName, 'ASSIGN', 'ClientAssignment', clientId, `Assigned client ${client?.companyName} to ${leader?.name}`);
    addToast('success', `Client assigned to ${leader?.name}`);
  };

  const grantMemberAccess = (
    assignmentId: string,
    memberId: string,
    access: Omit<MemberAccess, 'id' | 'assignmentId' | 'memberId'>,
    leaderId: string,
    leaderName: string
  ) => {
    const newAccess: MemberAccess = { id: genId(), assignmentId, memberId, ...access };
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              memberAccess: a.memberAccess.some((m) => m.memberId === memberId)
                ? a.memberAccess.map((m) => (m.memberId === memberId ? { ...m, ...access } : m))
                : [...a.memberAccess, newAccess],
            }
          : a
      )
    );
    const member = users.find((u) => u.id === memberId);
    addLog(leaderId, leaderName, 'GRANT_ACCESS', 'MemberAccess', assignmentId, `Granted ${member?.name} access`);
    addToast('success', `Access granted to ${member?.name}`);
  };

  const revokeMemberAccess = (assignmentId: string, memberId: string, leaderId: string, leaderName: string) => {
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === assignmentId
          ? { ...a, memberAccess: a.memberAccess.filter((m) => m.memberId !== memberId) }
          : a
      )
    );
    const member = users.find((u) => u.id === memberId);
    addLog(leaderId, leaderName, 'REVOKE_ACCESS', 'MemberAccess', assignmentId, `Revoked ${member?.name} access`);
    addToast('info', `Access revoked from ${member?.name}`);
  };

  const updateMemberAccess = (assignmentId: string, memberId: string, updates: Partial<MemberAccess>) => {
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === assignmentId
          ? { ...a, memberAccess: a.memberAccess.map((m) => (m.memberId === memberId ? { ...m, ...updates } : m)) }
          : a
      )
    );
  };

  // Helpers
  const getClientsForRole = (userId: string, role: Role): Client[] => {
    if (role === 'SUPER_ADMIN') return clients;
    if (role === 'TEAM_LEADER') {
      const myAssignments = assignments.filter((a) => a.userId === userId);
      return clients.filter((c) => myAssignments.some((a) => a.clientId === c.id));
    }
    if (role === 'TEAM_MEMBER') {
      const accessible: string[] = [];
      assignments.forEach((a) => {
        const access = a.memberAccess.find((m) => m.memberId === userId && m.canView);
        if (access) accessible.push(a.clientId);
      });
      return clients.filter((c) => accessible.includes(c.id));
    }
    return [];
  };

  const getMembersForLeader = (leaderId: string): User[] => {
    return users.filter((u) => u.teamLeaderId === leaderId);
  };

  const getAssignmentForClient = (clientId: string): ClientAssignment | undefined => {
    return assignments.find((a) => a.clientId === clientId);
  };

  const getMemberAccessForClient = (clientId: string, memberId: string): MemberAccess | undefined => {
    const assignment = assignments.find((a) => a.clientId === clientId);
    return assignment?.memberAccess.find((m) => m.memberId === memberId);
  };

  return (
    <CRMContext.Provider
      value={{
        users,
        clients,
        assignments,
        auditLogs,
        toasts,
        addToast,
        removeToast,
        createUser,
        updateUser,
        deleteUser,
        deactivateUser,
        activateUser,
        createClient,
        updateClient,
        deleteClient,
        assignClientToLeader,
        grantMemberAccess,
        revokeMemberAccess,
        updateMemberAccess,
        getClientsForRole,
        getMembersForLeader,
        getAssignmentForClient,
        getMemberAccessForClient,
      }}
    >
      {children}
    </CRMContext.Provider>
  );
};

export const useCRM = () => {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error('useCRM must be used within CRMProvider');
  return ctx;
};
