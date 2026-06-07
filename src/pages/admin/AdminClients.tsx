import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Plus, Search, Eye, Edit2, Trash2, Mail, UserCheck, Filter, CheckCircle, XCircle } from 'lucide-react';
import StatusBadge from '../../components/shared/StatusBadge';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import Modal from '../../components/shared/Modal';
import ClientForm from '../../components/admin/ClientForm';
import ClientDetail from '../../components/admin/ClientDetail';
import AssignLeaderModal from '../../components/admin/AssignLeaderModal';
import { Client } from '../../types';

const AdminClients: React.FC = () => {
  const { clients, deleteClient, addToast, users } = useCRM();
  const { currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [industryFilter, setIndustryFilter] = useState('ALL');
  const [leaderFilter, setLeaderFilter] = useState('ALL');

  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [assigningClient, setAssigningClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);
  const [emailClient, setEmailClient] = useState<Client | null>(null);

  const leaders = users.filter((u) => u.role === 'TEAM_LEADER');

  const filtered = clients.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.companyName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    const matchesIndustry = industryFilter === 'ALL' || c.industry === industryFilter;
    const matchesLeader =
      leaderFilter === 'ALL' || c.assignedLeaderId === leaderFilter;
    return matchesSearch && matchesStatus && matchesIndustry && matchesLeader;
  });

  const handleDelete = () => {
    if (!deletingClient) return;
    deleteClient(deletingClient.id);
    addToast('success', `Client "${deletingClient.companyName}" deleted.`);
    setDeletingClient(null);
  };

  const handleSendEmail = (client: Client) => {
    setEmailClient(client);
  };

  return (
    <Layout title="Clients" subtitle="Manage all client accounts">
      <div className="page-header">
        <div>
          <h1 className="page-title">Client Management</h1>
          <p className="page-description">{clients.length} total clients in the system</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditingClient(null); setShowForm(true); }}
          id="add-client-btn"
        >
          <Plus size={16} /> New Client
        </button>
      </div>

      {/* Toolbar */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              className="form-input"
              placeholder="Search by name, company, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="client-search"
            />
          </div>
          <div className="filter-group">
            <select
              className="form-input btn-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ width: 140 }}
            >
              <option value="ALL">All Status</option>
              <option value="ONBOARDING">Onboarding</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="COMPLETED">Completed</option>
            </select>
            <select
              className="form-input btn-sm"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              style={{ width: 140 }}
            >
              <option value="ALL">All Industries</option>
              <option value="IT">IT</option>
              <option value="Finance">Finance</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Retail">Retail</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Other">Other</option>
            </select>
            <select
              className="form-input btn-sm"
              value={leaderFilter}
              onChange={(e) => setLeaderFilter(e.target.value)}
              style={{ width: 160 }}
            >
              <option value="ALL">All Leaders</option>
              {leaders.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client / Company</th>
                <th>Contact / Web</th>
                <th>Business & Tax</th>
                <th>Review Status</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>OTP</th>
                <th>Missing Docs</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={11}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><Search size={28} /></div>
                      <div className="empty-state-title">No clients found</div>
                      <div className="empty-state-desc">Try adjusting your filters or add a new client</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((client) => {
                  const leader = users.find((u) => u.id === client.assignedLeaderId);
                  return (
                    <tr key={client.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--gray-100)' }}>{client.companyName}</div>
                        <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{client.name}</div>
                        {client.netBankingUserId && (
                          <div style={{ fontSize: 11, color: 'var(--green-600)', marginTop: 4, fontWeight: 600 }}>
                            🔑 Net Banking Ready
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontSize: 13 }}>{client.contactNo}</div>
                        <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{client.email}</div>
                        {client.website && (
                          <a href={client.website} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: 'var(--teal-500)', display: 'block', textDecoration: 'underline', marginTop: 2 }}>
                            {client.website.replace('https://', '').replace('http://', '')}
                          </a>
                        )}
                      </td>
                      <td>
                        <span style={{ fontSize: 13 }}>{client.industry || '—'}</span>
                        <div style={{ fontSize: 11, color: 'var(--gray-600)' }}>{client.businessType}</div>
                        {client.salesTaxFilerType && (
                          <span className="badge badge-info" style={{ fontSize: 10, marginTop: 4, padding: '2px 6px' }}>
                            Tax: {client.salesTaxFilerType}
                          </span>
                        )}
                      </td>
                      <td>
                        {client.reviewBy ? (
                          <div style={{ fontSize: 12 }}><strong>By:</strong> {client.reviewBy}</div>
                        ) : (
                          <div style={{ fontSize: 11, color: 'var(--gray-600)' }}>No reviewer</div>
                        )}
                        {client.reviewUntil && (
                          <div style={{ fontSize: 11, color: 'var(--gray-500)' }}><strong>Until:</strong> {new Date(client.reviewUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                        )}
                        {client.payrollUpdatedUntil && (
                          <div style={{ fontSize: 11, color: 'var(--gray-500)' }}><strong>Payroll:</strong> {new Date(client.payrollUpdatedUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                        )}
                        {client.bankUpdatedUntil && (
                          <div style={{ fontSize: 11, color: 'var(--gray-500)' }}><strong>Bank:</strong> {new Date(client.bankUpdatedUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                        )}
                      </td>
                      <td><StatusBadge status={client.status} /></td>
                      <td>
                        {leader ? (
                          <span style={{ fontSize: 13, color: 'var(--gray-300)' }}>{leader.name}</span>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>Unassigned</span>
                        )}
                      </td>
                      <td>
                        {client.gmailOtpVerified ? (
                          <CheckCircle size={16} style={{ color: 'var(--green-500)' }} />
                        ) : (
                          <XCircle size={16} style={{ color: 'var(--red-400)' }} />
                        )}
                      </td>
                      <td>
                        {client.missingDocuments && client.missingDocuments.length > 0 ? (
                          <span className="badge badge-warning">
                            <span className="badge-dot" />
                            {client.missingDocuments.length} Missing
                          </span>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>None</span>
                        )}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-ghost btn-icon btn-sm"
                            title="View"
                            onClick={() => setViewingClient(client)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-icon btn-sm"
                            title="Edit"
                            onClick={() => { setEditingClient(client); setShowForm(true); }}
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-icon btn-sm"
                            title="Assign Leader"
                            onClick={() => setAssigningClient(client)}
                            style={{ color: 'var(--teal-400)' }}
                          >
                            <UserCheck size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-icon btn-sm"
                            title="Send Email"
                            onClick={() => handleSendEmail(client)}
                            style={{ color: 'var(--orange-400)' }}
                          >
                            <Mail size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-icon btn-sm"
                            title="Delete"
                            onClick={() => setDeletingClient(client)}
                            style={{ color: 'var(--red-400)' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Client Form Modal */}
      {showForm && (
        <ClientForm
          client={editingClient}
          onClose={() => { setShowForm(false); setEditingClient(null); }}
        />
      )}

      {/* Client Detail Modal */}
      {viewingClient && (
        <ClientDetail
          client={viewingClient}
          onClose={() => setViewingClient(null)}
          onEdit={() => { setEditingClient(viewingClient); setViewingClient(null); setShowForm(true); }}
        />
      )}

      {/* Assign Leader Modal */}
      {assigningClient && (
        <AssignLeaderModal
          client={assigningClient}
          onClose={() => setAssigningClient(null)}
        />
      )}

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deletingClient}
        title="Delete Client"
        message={`Are you sure you want to delete "${deletingClient?.companyName}"? This action cannot be undone and will remove all assignments.`}
        confirmText="Delete Client"
        onConfirm={handleDelete}
        onCancel={() => setDeletingClient(null)}
      />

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

export default AdminClients;
