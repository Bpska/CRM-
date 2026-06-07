import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Eye, Edit2, Search, AlertTriangle, CheckCircle, XCircle, Plus, X, Mail } from 'lucide-react';
import StatusBadge from '../../components/shared/StatusBadge';
import ClientDetail from '../../components/admin/ClientDetail';
import Modal from '../../components/shared/Modal';
import { Client } from '../../types';

const LeaderClients: React.FC = () => {
  const { currentUser } = useAuth();
  const { getClientsForRole, updateClient, addToast } = useCRM();
  const myClients = getClientsForRole(currentUser!.id, 'TEAM_LEADER');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [emailClient, setEmailClient] = useState<Client | null>(null);

  const [remarks, setRemarks] = useState('');
  const [missingInput, setMissingInput] = useState('');
  const [editMissing, setEditMissing] = useState<string[]>([]);

  const handleSendEmail = (client: Client) => {
    setEmailClient(client);
  };

  const filtered = myClients.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = !q || c.companyName.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const openEdit = (c: Client) => {
    setEditingClient(c);
    setRemarks(c.remarks || '');
    setEditMissing([...(c.missingDocuments || [])]);
  };

  const addMissing = () => {
    const val = missingInput.trim();
    if (val && !editMissing.includes(val)) {
      setEditMissing((prev) => [...prev, val]);
      setMissingInput('');
    }
  };

  const removeMissing = (tag: string) => setEditMissing((prev) => prev.filter((d) => d !== tag));

  const handleSave = () => {
    if (!editingClient) return;
    updateClient(editingClient.id, { remarks, missingDocuments: editMissing });
    addToast('success', `Client "${editingClient.companyName}" updated.`);
    setEditingClient(null);
  };

  return (
    <Layout title="My Clients" subtitle="Clients assigned to you">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Clients</h1>
          <p className="page-description">{myClients.length} clients assigned to you</p>
        </div>
      </div>

      <div className="card" style={{ padding: '14px 20px', marginBottom: 20 }}>
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input className="form-input" placeholder="Search clients..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="filter-group">
            <select className="form-input btn-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: 140 }}>
              <option value="ALL">All Status</option>
              <option value="ONBOARDING">Onboarding</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client / Company</th>
                <th>Filer & Review</th>
                <th>Updated Until</th>
                <th>Status</th>
                <th>OTP</th>
                <th>Missing Docs</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--gray-100)' }}>{c.companyName}</div>
                    <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{c.name} · {c.contactNo}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 13 }}><strong>Filer Type:</strong> {c.salesTaxFilerType || '—'}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-600)' }}><strong>Reviewer:</strong> {c.reviewBy || '—'}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: 11, color: 'var(--gray-600)' }}><strong>Payroll:</strong> {c.payrollUpdatedUntil ? new Date(c.payrollUpdatedUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-600)' }}><strong>Bank:</strong> {c.bankUpdatedUntil ? new Date(c.bankUpdatedUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}</div>
                    <div style={{ fontSize: 11, color: 'var(--orange-600)' }}><strong>Review Limit:</strong> {c.reviewUntil ? new Date(c.reviewUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}</div>
                  </td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    {c.gmailOtpVerified
                      ? <CheckCircle size={15} style={{ color: 'var(--green-500)' }} />
                      : <XCircle size={15} style={{ color: 'var(--red-400)' }} />}
                  </td>
                  <td>
                    {c.missingDocuments && c.missingDocuments.length > 0 ? (
                      <span className="badge badge-warning">
                        <span className="badge-dot" />
                        {c.missingDocuments.length} Missing
                      </span>
                    ) : <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>None</span>}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-ghost btn-icon btn-sm" title="View" onClick={() => setViewingClient(c)}>
                        <Eye size={14} />
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Edit Notes & Missing Docs" onClick={() => openEdit(c)} style={{ color: 'var(--teal-400)' }}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Send Email" onClick={() => handleSendEmail(c)} style={{ color: 'var(--orange-400)' }}>
                        <Mail size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><Search size={28} /></div>
                    <div className="empty-state-title">No clients found</div>
                  </div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewingClient && (
        <ClientDetail
          client={viewingClient}
          onClose={() => setViewingClient(null)}
          onEdit={() => { openEdit(viewingClient); setViewingClient(null); }}
        />
      )}

      {/* Edit Modal (Leader-specific — only remarks + missing docs) */}
      <Modal
        isOpen={!!editingClient}
        title={`Edit — ${editingClient?.companyName}`}
        onClose={() => setEditingClient(null)}
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditingClient(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
          </>
        }
      >
        <div className="alert alert-info" style={{ marginBottom: 16, fontSize: 12 }}>
          As Team Leader, you can only update remarks and missing documents.
        </div>
        <div className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">Remarks / Addendum</label>
          <textarea className="form-input" rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Missing Documents</label>
          <div className="flex gap-2" style={{ marginBottom: 8 }}>
            <input
              className="form-input"
              style={{ flex: 1 }}
              placeholder="Add missing document..."
              value={missingInput}
              onChange={(e) => setMissingInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addMissing(); }}}
            />
            <button type="button" className="btn btn-secondary btn-sm" onClick={addMissing}><Plus size={14} /></button>
          </div>
          <div className="tags-container">
            {editMissing.map((d) => (
              <span key={d} className="tag tag-missing">
                {d}
                <button type="button" className="tag-remove" onClick={() => removeMissing(d)}><X size={12} /></button>
              </span>
            ))}
            {editMissing.length === 0 && <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>No missing documents</span>}
          </div>
        </div>
      </Modal>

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

export default LeaderClients;
