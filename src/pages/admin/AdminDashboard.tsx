import React from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  Users,
  UserCheck,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
} from 'lucide-react';
import StatusBadge from '../../components/shared/StatusBadge';

const AdminDashboard: React.FC = () => {
  const { clients, users, auditLogs } = useCRM();
  const { currentUser } = useAuth();

  const totalClients = clients.length;
  const onboarding = clients.filter((c) => c.status === 'ONBOARDING').length;
  const active = clients.filter((c) => c.status === 'ACTIVE').length;
  const inactive = clients.filter((c) => c.status === 'INACTIVE').length;
  const completed = clients.filter((c) => c.status === 'COMPLETED').length;
  const teamLeaders = users.filter((u) => u.role === 'TEAM_LEADER').length;
  const teamMembers = users.filter((u) => u.role === 'TEAM_MEMBER').length;
  const missingDocs = clients.filter((c) => c.missingDocuments && c.missingDocuments.length > 0).length;

  const recentLogs = auditLogs.slice(0, 12);

  const auditDotClass = (action: string) => {
    const a = action.toUpperCase();
    if (a === 'CREATE') return 'create';
    if (a === 'UPDATE') return 'update';
    if (a === 'DELETE' || a === 'DEACTIVATE') return 'delete';
    if (a === 'ASSIGN') return 'assign';
    if (a === 'SEND_EMAIL') return 'email';
    if (a.includes('ACCESS')) return 'access';
    return '';
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Layout title="Dashboard" subtitle={`Welcome back, ${currentUser?.name}`}>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon"><Briefcase size={22} /></div>
          <div className="stat-value">{totalClients}</div>
          <div className="stat-label">Total Clients</div>
          <div className="stat-sub">
            {active} Active · {onboarding} Onboarding · {inactive} Inactive
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-card-icon"><AlertTriangle size={22} /></div>
          <div className="stat-value">{missingDocs}</div>
          <div className="stat-label">Missing Documents</div>
          <div className="stat-sub">Clients with pending docs</div>
        </div>
        <div className="stat-card green">
          <div className="stat-card-icon"><UserCheck size={22} /></div>
          <div className="stat-value">{teamLeaders}</div>
          <div className="stat-label">Team Leaders</div>
          <div className="stat-sub">Active team leaders</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-card-icon"><Users size={22} /></div>
          <div className="stat-value">{teamMembers}</div>
          <div className="stat-label">Team Members</div>
          <div className="stat-sub">Across all teams</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Client Status Breakdown */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Client Status Breakdown</div>
              <div className="card-subtitle">Distribution by current status</div>
            </div>
            <TrendingUp size={18} style={{ color: 'var(--teal-400)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Active', count: active, color: 'var(--green-500)', pct: Math.round((active / totalClients) * 100) },
              { label: 'Onboarding', count: onboarding, color: 'var(--teal-400)', pct: Math.round((onboarding / totalClients) * 100) },
              { label: 'Inactive', count: inactive, color: 'var(--red-400)', pct: Math.round((inactive / totalClients) * 100) },
              { label: 'Completed', count: completed, color: '#a78bfa', pct: Math.round((completed / totalClients) * 100) },
            ].map(({ label, count, color, pct }) => (
              <div key={label}>
                <div className="flex justify-between mb-2" style={{ marginBottom: 6 }}>
                  <span className="text-sm" style={{ color: 'var(--gray-300)' }}>{label}</span>
                  <span className="text-sm font-semibold" style={{ color }}>{count} ({pct || 0}%)</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.06)' }}>
                  <div
                    style={{
                      height: '100%',
                      borderRadius: 3,
                      background: color,
                      width: `${pct || 0}%`,
                      transition: 'width 0.8s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Clients */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Clients</div>
              <div className="card-subtitle">Latest client additions</div>
            </div>
            <Clock size={18} style={{ color: 'var(--teal-400)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {clients.slice(0, 5).map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3"
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.04)',
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: 'linear-gradient(135deg, var(--navy-600), var(--navy-500))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'var(--teal-400)',
                    flexShrink: 0,
                  }}
                >
                  {c.name[0]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="text-sm font-semibold truncate" style={{ color: 'var(--gray-200)' }}>
                    {c.companyName}
                  </div>
                  <div className="text-xs text-muted truncate">{c.name}</div>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Recent Activity</div>
            <div className="card-subtitle">Last 12 system events</div>
          </div>
          <Activity size={18} style={{ color: 'var(--teal-400)' }} />
        </div>
        <div className="audit-list">
          {recentLogs.map((log) => (
            <div key={log.id} className="audit-item">
              <div className={`audit-dot ${auditDotClass(log.action)}`} />
              <div className="audit-content">
                <div className="audit-action">
                  <span className={`audit-badge ${log.action}`}>{log.action}</span>
                  {'  '}
                  {log.details || `${log.action} on ${log.entity}`}
                </div>
                <div className="audit-meta">
                  <span>by {log.userName}</span>
                  <span>{formatDate(log.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
