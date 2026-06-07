import React from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Users, AlertTriangle, Clock, FileText, CheckCircle } from 'lucide-react';
import StatusBadge from '../../components/shared/StatusBadge';
import { useNavigate } from 'react-router-dom';

const LeaderDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { getClientsForRole, getMembersForLeader, users } = useCRM();
  const navigate = useNavigate();

  const myClients = getClientsForRole(currentUser!.id, 'TEAM_LEADER');
  const myMembers = getMembersForLeader(currentUser!.id);
  const missingDocs = myClients.filter((c) => c.missingDocuments && c.missingDocuments.length > 0);
  const activeClients = myClients.filter((c) => c.status === 'ACTIVE').length;

  return (
    <Layout title="Dashboard" subtitle={`Welcome, ${currentUser?.name}`}>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon"><Briefcase size={22} /></div>
          <div className="stat-value">{myClients.length}</div>
          <div className="stat-label">My Clients</div>
          <div className="stat-sub">{activeClients} Active</div>
        </div>
        <div className="stat-card green">
          <div className="stat-card-icon"><Users size={22} /></div>
          <div className="stat-value">{myMembers.length}</div>
          <div className="stat-label">Team Members</div>
          <div className="stat-sub">{myMembers.filter((m) => m.isActive).length} Active</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-card-icon"><AlertTriangle size={22} /></div>
          <div className="stat-value">{missingDocs.length}</div>
          <div className="stat-label">Missing Documents</div>
          <div className="stat-sub">Clients pending docs</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-card-icon"><CheckCircle size={22} /></div>
          <div className="stat-value">{myClients.filter((c) => c.gmailOtpVerified).length}</div>
          <div className="stat-label">OTP Verified</div>
          <div className="stat-sub">Digitally signed clients</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24 }}>
        {/* My Clients */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">My Clients</div>
              <div className="card-subtitle">All clients assigned to you</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/leader/clients')}>View All</button>
          </div>
          {myClients.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Briefcase size={28} /></div>
              <div className="empty-state-title">No clients assigned</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {myClients.slice(0, 5).map((c) => (
                <div key={c.id} className="flex items-center gap-3" style={{
                  padding: '10px 12px', borderRadius: 8,
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: 'linear-gradient(135deg, var(--navy-600), var(--navy-500))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 700, color: 'var(--teal-400)', flexShrink: 0,
                  }}>
                    {c.name[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="text-sm font-semibold truncate" style={{ color: 'var(--gray-200)' }}>{c.companyName}</div>
                    <div className="text-xs text-muted">{c.industry || 'N/A'}</div>
                  </div>
                  <StatusBadge status={c.status} />
                  {c.missingDocuments && c.missingDocuments.length > 0 && (
                    <AlertTriangle size={14} style={{ color: 'var(--orange-400)', flexShrink: 0 }} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Team Members */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">My Team</div>
              <div className="card-subtitle">Members in your team</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/leader/team')}>Manage</button>
          </div>
          {myMembers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Users size={28} /></div>
              <div className="empty-state-title">No team members yet</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {myMembers.map((m) => (
                <div key={m.id} className="flex items-center gap-3" style={{
                  padding: '10px 12px', borderRadius: 8,
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)',
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #8b5cf6, var(--navy-600))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, color: 'white', flexShrink: 0,
                  }}>
                    {m.name[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="text-sm font-semibold" style={{ color: 'var(--gray-200)' }}>{m.name}</div>
                    <div className="text-xs text-muted truncate">{m.email}</div>
                  </div>
                  <span className={`badge ${m.isActive ? 'badge-active' : 'badge-inactive'}`} style={{ fontSize: 10 }}>
                    <span className="badge-dot" />{m.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Missing Docs Alert */}
      {missingDocs.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <div className="card-header">
            <div>
              <div className="card-title" style={{ color: 'var(--orange-400)' }}>
                <AlertTriangle size={16} style={{ display: 'inline', marginRight: 6 }} />
                Clients with Missing Documents
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {missingDocs.map((c) => (
              <div key={c.id} className="flex items-center gap-3" style={{
                padding: '12px 14px', borderRadius: 8,
                background: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.15)',
              }}>
                <AlertTriangle size={14} style={{ color: 'var(--orange-400)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: 600, color: 'var(--gray-200)', fontSize: 13 }}>{c.companyName}</span>
                </div>
                <div className="tags-container" style={{ margin: 0 }}>
                  {c.missingDocuments?.map((d) => (
                    <span key={d} className="tag tag-missing" style={{ fontSize: 11 }}>{d}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default LeaderDashboard;
