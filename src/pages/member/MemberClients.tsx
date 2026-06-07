import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Eye, Search, CheckCircle, XCircle, Lock, FileText, Mail, AlertTriangle } from 'lucide-react';
import StatusBadge from '../../components/shared/StatusBadge';
import ClientDetail from '../../components/admin/ClientDetail';
import Modal from '../../components/shared/Modal';
import { Client } from '../../types';

const MemberClients: React.FC = () => {
  const { currentUser } = useAuth();
  const { getClientsForRole, assignments, getMemberAccessForClient, addToast } = useCRM();

  const myClients = getClientsForRole(currentUser!.id, 'TEAM_MEMBER');
  const [search, setSearch] = useState('');
  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [emailClient, setEmailClient] = useState<Client | null>(null);

  const filtered = myClients.filter((c) => {
    const q = search.toLowerCase();
    return !q || c.companyName.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
  });

  const handleSendEmail = (client: Client) => {
    setEmailClient(client);
  };

  return (
    <Layout title="My Clients" subtitle="Clients you have access to">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Clients</h1>
          <p className="page-description">{myClients.length} clients accessible to you</p>
        </div>
      </div>

      {myClients.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Lock size={28} /></div>
            <div className="empty-state-title">No clients assigned</div>
            <div className="empty-state-desc">
              Your Team Leader needs to grant you access to clients.
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="card" style={{ padding: '14px 20px', marginBottom: 20 }}>
            <div className="search-box" style={{ maxWidth: 360 }}>
              <Search size={16} className="search-icon" />
              <input className="form-input" placeholder="Search clients..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
            {filtered.map((c) => {
              const myAccess = getMemberAccessForClient(c.id, currentUser!.id);
              return (
                <div key={c.id} className="card" style={{ padding: 20 }}>
                  <div className="flex items-center gap-3" style={{ marginBottom: 14 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 10,
                      background: 'linear-gradient(135deg, var(--navy-600), var(--teal-600))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 18, fontWeight: 800, color: 'white', flexShrink: 0,
                    }}>
                      {c.name[0]}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: 'var(--gray-100)', fontSize: 15 }} className="truncate">
                        {c.companyName}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{c.name}</div>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                    <div style={{ padding: '8px 10px', borderRadius: 6, background: 'var(--navy-700)', border: '1px solid var(--navy-600)' }}>
                      <div style={{ fontSize: 10, color: 'var(--gray-600)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2 }}>Industry</div>
                      <div style={{ fontSize: 13, color: 'var(--gray-100)' }}>{c.industry || '—'}</div>
                    </div>
                    <div style={{ padding: '8px 10px', borderRadius: 6, background: 'var(--navy-700)', border: '1px solid var(--navy-600)' }}>
                      <div style={{ fontSize: 10, color: 'var(--gray-600)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2 }}>Filer Type</div>
                      <div style={{ fontSize: 13, color: 'var(--gray-100)' }}>{c.salesTaxFilerType || '—'}</div>
                    </div>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--gray-500)', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 14, borderTop: '1px solid var(--navy-600)', paddingTop: 10 }}>
                    <div><strong>Review By:</strong> {c.reviewBy || '—'}</div>
                    <div><strong>Review Until:</strong> {c.reviewUntil ? new Date(c.reviewUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</div>
                    <div><strong>Payroll Updated:</strong> {c.payrollUpdatedUntil ? new Date(c.payrollUpdatedUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</div>
                    <div><strong>Bank Updated:</strong> {c.bankUpdatedUntil ? new Date(c.bankUpdatedUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</div>
                  </div>

                  {/* Missing docs alert */}
                  {c.missingDocuments && c.missingDocuments.length > 0 && (
                    <div style={{
                      padding: '8px 10px', borderRadius: 6, marginBottom: 12,
                      background: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.2)',
                      fontSize: 12, color: 'var(--orange-400)',
                    }}>
                      ⚠️ {c.missingDocuments.length} missing document{c.missingDocuments.length !== 1 ? 's' : ''}
                    </div>
                  )}

                  {/* Permissions */}
                  <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
                    <span className="badge" style={{ background: 'rgba(6,182,212,0.1)', color: 'var(--teal-400)', fontSize: 10 }}>
                      <CheckCircle size={10} /> View
                    </span>
                    {myAccess?.canEditDocuments && (
                      <span className="badge" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--green-500)', fontSize: 10 }}>
                        <CheckCircle size={10} /> Edit Docs
                      </span>
                    )}
                    {myAccess?.canAddMissing && (
                      <span className="badge" style={{ background: 'rgba(139,92,246,0.1)', color: '#a78bfa', fontSize: 10 }}>
                        <CheckCircle size={10} /> Missing Docs
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setViewingClient(c)}>
                      <Eye size={14} /> Details
                    </button>
                    <button className="btn btn-orange btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handleSendEmail(c)}>
                      <Mail size={14} /> Request Docs
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {viewingClient && (
        <ClientDetail
          client={viewingClient}
          onClose={() => setViewingClient(null)}
          onEdit={() => {}} // Members cannot edit
        />
      )}

      {/* Email Preview Modal */}
      {emailClient && (() => {
        const missingFields: string[] = [];
        if (!emailClient.netBankingUserId) missingFields.push('Net Banking User ID');
        if (!emailClient.netBankingPassword) missingFields.push('Net Banking Password');
        if (!emailClient.securityCode) missingFields.push('Security Code (Sec Code)');
        if (!emailClient.website) missingFields.push('Website URL');
        if (!emailClient.salesTaxFilerType) missingFields.push('Sales Tax Filer Type');
        if (!emailClient.padmanava) missingFields.push('Padmanava Reference');
        if (!emailClient.natureOfBusiness) missingFields.push('Nature of Business Description');
        if (!emailClient.gmailOtpVerified) missingFields.push('Gmail OTP Signature Verification');
        
        const allMissing = [...missingFields, ...(emailClient.missingDocuments || [])];
        
        return (
          <Modal isOpen={!!emailClient} onClose={() => setEmailClient(null)} title="Request Missing Details">
            <div style={{ padding: 20 }}>
              <div className="form-group mb-3">
                <label className="form-label">To:</label>
                <input className="form-input" value={emailClient.email} readOnly />
              </div>
              <div className="form-group mb-3">
                <label className="form-label">Subject:</label>
                <input className="form-input" value={`Action Required: Complete onboarding for ${emailClient.companyName}`} readOnly />
              </div>
              <div className="form-group mb-3">
                <label className="form-label">Email Body Preview:</label>
                <div style={{
                  background: 'var(--navy-700)',
                  border: '1px solid var(--navy-600)',
                  padding: 16,
                  borderRadius: 6,
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: 'var(--gray-100)',
                  maxHeight: 200,
                  overflowY: 'auto'
                }}>
                  <p>Dear {emailClient.name},</p>
                  <p style={{ margin: '10px 0' }}>We noticed that some important details are missing in your LogiSaar CRM business profile. Please send us the following information as soon as possible:</p>
                  <ul style={{ paddingLeft: 20, margin: '10px 0' }}>
                    {allMissing.map((f, i) => (
                      <li key={i} style={{ color: 'var(--red-600)', fontWeight: 600 }}>• {f}</li>
                    ))}
                  </ul>
                  <p>Thank you for your cooperation.</p>
                  <p style={{ marginTop: 10 }}>Best regards,<br />LogiSaar Administration</p>
                </div>
              </div>
              <div className="flex justify-end gap-2" style={{ marginTop: 20 }}>
                <button className="btn btn-secondary" onClick={() => setEmailClient(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={() => {
                  addToast('success', `Email sent to ${emailClient.email} successfully with empty details list!`);
                  setEmailClient(null);
                }}>
                  Send Email properly
                </button>
              </div>
            </div>
          </Modal>
        );
      })()}
    </Layout>
  );
};

export default MemberClients;
