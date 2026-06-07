import React from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, FileText, AlertTriangle, CheckCircle, Eye } from 'lucide-react';
import StatusBadge from '../../components/shared/StatusBadge';
import { useNavigate } from 'react-router-dom';

const MemberDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { getClientsForRole, assignments } = useCRM();
  const navigate = useNavigate();

  const myClients = getClientsForRole(currentUser!.id, 'TEAM_MEMBER');

  // Find my access details
  const myAccessList = assignments.flatMap((a) =>
    a.memberAccess.filter((m) => m.memberId === currentUser!.id).map((m) => ({ ...m, clientId: a.clientId }))
  );

  const withEditDocs = myAccessList.filter((a) => a.canEditDocuments).length;
  const withMissingDocs = myClients.filter((c) => c.missingDocuments && c.missingDocuments.length > 0);
  const completed = myClients.filter((c) => c.status === 'ACTIVE' && (!c.missingDocuments || c.missingDocuments.length === 0));

  return (
    <Layout title="Dashboard" subtitle={`Welcome, ${currentUser?.name}`}>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon"><Briefcase size={22} /></div>
          <div className="stat-value">{myClients.length}</div>
          <div className="stat-label">My Clients</div>
          <div className="stat-sub">Clients I can view</div>
        </div>
        <div className="stat-card green">
          <div className="stat-card-icon"><FileText size={22} /></div>
          <div className="stat-value">{withEditDocs}</div>
          <div className="stat-label">Can Edit Documents</div>
          <div className="stat-sub">Clients where I can upload</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-card-icon"><AlertTriangle size={22} /></div>
          <div className="stat-value">{withMissingDocs.length}</div>
          <div className="stat-label">Missing Documents</div>
          <div className="stat-sub">Clients with pending docs</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-card-icon"><CheckCircle size={22} /></div>
          <div className="stat-value">{completed.length}</div>
          <div className="stat-label">Documents Complete</div>
          <div className="stat-sub">No missing docs</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Accessible Clients */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">My Accessible Clients</div>
              <div className="card-subtitle">Clients Team Leader granted you access to</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/member/clients')}>View All</button>
          </div>
          {myClients.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Briefcase size={28} /></div>
              <div className="empty-state-title">No clients assigned</div>
              <div className="empty-state-desc">Contact your Team Leader to get client access</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {myClients.map((c) => {
                const myAccess = myAccessList.find((a) => a.clientId === c.id);
                return (
                  <div key={c.id} style={{
                    padding: '12px 14px', borderRadius: 8,
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)',
                  }}>
                    <div className="flex items-center gap-3">
                      <div style={{
                        width: 36, height: 36, borderRadius: 8,
                        background: 'linear-gradient(135deg, var(--navy-600), var(--navy-500))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, fontWeight: 700, color: 'var(--teal-400)', flexShrink: 0,
                      }}>
                        {c.name[0]}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="text-sm font-semibold truncate" style={{ color: 'var(--gray-200)' }}>{c.companyName}</div>
                        <div style={{ fontSize: 11, color: 'var(--gray-600)', display: 'flex', gap: 8, marginTop: 2 }}>
                          {myAccess?.canEditDocuments && <span style={{ color: 'var(--teal-400)' }}>✓ Edit Docs</span>}
                          {myAccess?.canAddMissing && <span style={{ color: '#a78bfa' }}>✓ Missing Docs</span>}
                        </div>
                      </div>
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Missing Docs Summary */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title" style={{ color: withMissingDocs.length > 0 ? 'var(--orange-400)' : 'var(--white)' }}>
                Missing Documents
              </div>
              <div className="card-subtitle">Documents pending for your clients</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/member/documents')}>View All</button>
          </div>
          {withMissingDocs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><CheckCircle size={28} /></div>
              <div className="empty-state-title" style={{ color: 'var(--green-500)' }}>All documents complete!</div>
              <div className="empty-state-desc">No missing documents for your clients</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {withMissingDocs.map((c) => (
                <div key={c.id} style={{
                  padding: '12px 14px', borderRadius: 8,
                  background: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.15)',
                }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--gray-200)', marginBottom: 6 }}>
                    {c.companyName}
                  </div>
                  <div className="tags-container" style={{ margin: 0 }}>
                    {c.missingDocuments?.map((d) => (
                      <span key={d} className="tag tag-missing" style={{ fontSize: 11 }}>{d}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* My Permissions Summary */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <div>
            <div className="card-title">My Access Permissions</div>
            <div className="card-subtitle">Permissions granted to you per client</div>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Can View</th>
                <th>Can Edit Documents</th>
                <th>Manage Missing Docs</th>
              </tr>
            </thead>
            <tbody>
              {myClients.map((c) => {
                const a = myAccessList.find((acc) => acc.clientId === c.id);
                const Icon = ({ val }: { val: boolean }) =>
                  val ? <CheckCircle size={16} style={{ color: 'var(--green-500)' }} /> : <span style={{ color: 'var(--gray-600)', fontSize: 13 }}>—</span>;
                return (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--gray-100)' }}>{c.companyName}</div>
                      <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{c.name}</div>
                    </td>
                    <td><Icon val={a?.canView || false} /></td>
                    <td><Icon val={a?.canEditDocuments || false} /></td>
                    <td><Icon val={a?.canAddMissing || false} /></td>
                  </tr>
                );
              })}
              {myClients.length === 0 && (
                <tr><td colSpan={4}>
                  <div className="empty-state" style={{ padding: '30px 20px' }}>
                    <div className="empty-state-title">No access granted yet</div>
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

export default MemberDashboard;
