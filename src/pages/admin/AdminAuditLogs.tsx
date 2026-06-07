import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { Search, Filter } from 'lucide-react';

const actionColors: Record<string, string> = {
  CREATE: 'create', UPDATE: 'update', DELETE: 'delete', DEACTIVATE: 'delete',
  ASSIGN: 'assign', SEND_EMAIL: 'email', GRANT_ACCESS: 'access', REVOKE_ACCESS: 'delete',
};

const AdminAuditLogs: React.FC = () => {
  const { auditLogs, users } = useCRM();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [userFilter, setUserFilter] = useState('ALL');

  const allUsers = users;

  const filtered = auditLogs.filter((log) => {
    const q = search.toLowerCase();
    const matchSearch = !q || log.details?.toLowerCase().includes(q) || log.userName.toLowerCase().includes(q) || log.entity.toLowerCase().includes(q);
    const matchAction = actionFilter === 'ALL' || log.action === actionFilter;
    const matchUser = userFilter === 'ALL' || log.userId === userFilter;
    return matchSearch && matchAction && matchUser;
  });

  const formatDate = (iso: string) => new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const uniqueActions = Array.from(new Set(auditLogs.map((l) => l.action)));

  return (
    <Layout title="Audit Logs" subtitle="Complete system activity trail">
      <div className="page-header">
        <div>
          <h1 className="page-title">Audit Logs</h1>
          <p className="page-description">{auditLogs.length} total events recorded</p>
        </div>
      </div>

      <div className="card" style={{ padding: '14px 20px', marginBottom: 20 }}>
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              className="form-input"
              placeholder="Search logs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <select className="form-input btn-sm" value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} style={{ width: 160 }}>
              <option value="ALL">All Actions</option>
              {uniqueActions.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <select className="form-input btn-sm" value={userFilter} onChange={(e) => setUserFilter(e.target.value)} style={{ width: 180 }}>
              <option value="ALL">All Users</option>
              {allUsers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Details</th>
                <th>User</th>
                <th>Entity</th>
                <th>Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td>
                    <span className={`audit-badge ${log.action}`}>{log.action}</span>
                  </td>
                  <td style={{ maxWidth: 320 }}>
                    <span style={{ fontSize: 13, color: 'var(--gray-300)' }}>{log.details || '—'}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--gray-200)', fontSize: 13 }}>{log.userName}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-600)' }}>
                      {allUsers.find((u) => u.id === log.userId)?.role?.replace('_', ' ')}
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: 12, background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4, color: 'var(--gray-400)' }}>
                      {log.entity}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--gray-500)', whiteSpace: 'nowrap' }}>
                    {formatDate(log.createdAt)}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><Search size={28} /></div>
                    <div className="empty-state-title">No logs found</div>
                  </div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default AdminAuditLogs;
