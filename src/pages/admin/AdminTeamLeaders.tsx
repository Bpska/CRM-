import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, UserCheck, Eye, Search, ToggleLeft, ToggleRight, X } from 'lucide-react';
import { User } from '../../types';
import StatusBadge from '../../components/shared/StatusBadge';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import Modal from '../../components/shared/Modal';

const AdminTeamLeaders: React.FC = () => {
  const { users, createUser, updateUser, deleteUser, deactivateUser, activateUser, clients, addToast, assignClientToLeader } = useCRM();
  const { currentUser } = useAuth();

  const leaders = users.filter((u) => u.role === 'TEAM_LEADER');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [assigningLeader, setAssigningLeader] = useState<User | null>(null);

  const [form, setForm] = useState({ name: '', email: '', contactNo: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = leaders.filter((l) => {
    const q = search.toLowerCase();
    return !q || l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q);
  });

  const getClientCount = (leaderId: string) =>
    clients.filter((c) => c.assignedLeaderId === leaderId).length;

  const getTeamMemberCount = (leaderId: string) =>
    users.filter((u) => u.teamLeaderId === leaderId).length;

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name) e.name = 'Name required';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email required';
    if (!editingUser && !form.password) e.password = 'Password required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const openCreate = () => {
    setEditingUser(null);
    setForm({ name: '', email: '', contactNo: '', password: '' });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setForm({ name: u.name, email: u.email, contactNo: u.contactNo || '', password: '' });
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (editingUser) {
      updateUser(editingUser.id, { name: form.name, email: form.email, contactNo: form.contactNo });
      addToast('success', `Team Leader "${form.name}" updated.`);
    } else {
      createUser({ name: form.name, email: form.email, contactNo: form.contactNo, role: 'TEAM_LEADER', isActive: true });
      addToast('success', `Team Leader "${form.name}" created. Welcome email sent.`);
    }
    setShowForm(false);
  };

  const handleDelete = () => {
    if (!deletingUser) return;
    deleteUser(deletingUser.id);
    addToast('success', `Team Leader "${deletingUser.name}" deleted.`);
    setDeletingUser(null);
  };

  const toggleActive = (u: User) => {
    if (u.isActive) {
      deactivateUser(u.id);
      addToast('info', `${u.name} deactivated.`);
    } else {
      activateUser(u.id);
      addToast('success', `${u.name} activated.`);
    }
  };

  return (
    <Layout title="Team Leaders" subtitle="Manage team leader accounts">
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Leaders</h1>
          <p className="page-description">{leaders.length} team leaders registered</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="add-leader-btn">
          <Plus size={16} /> New Team Leader
        </button>
      </div>

      <div className="card" style={{ padding: '14px 20px', marginBottom: 20 }}>
        <div className="search-box" style={{ maxWidth: 360 }}>
          <Search size={16} className="search-icon" />
          <input
            className="form-input"
            placeholder="Search leaders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Leader</th>
                <th>Contact</th>
                <th>Clients</th>
                <th>Team Size</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div style={{
                        width: 36, height: 36, borderRadius: 8,
                        background: 'linear-gradient(135deg, var(--teal-600), var(--navy-500))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0,
                      }}>
                        {u.name[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--gray-100)' }}>{u.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{u.contactNo || '—'}</td>
                  <td>
                    <span style={{ fontWeight: 600, color: 'var(--teal-400)', fontSize: 15 }}>
                      {getClientCount(u.id)}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--gray-600)', marginLeft: 4 }}>clients</span>
                  </td>
                  <td>
                    <span style={{ fontWeight: 600, color: '#a78bfa', fontSize: 15 }}>
                      {getTeamMemberCount(u.id)}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--gray-600)', marginLeft: 4 }}>members</span>
                  </td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-active' : 'badge-inactive'}`}>
                      <span className="badge-dot" />
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                    {new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => openEdit(u)}>
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Assign Clients"
                        onClick={() => setAssigningLeader(u)}
                        style={{ color: 'var(--teal-600)' }}
                      >
                        <UserCheck size={14} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        title={u.isActive ? 'Deactivate' : 'Activate'}
                        onClick={() => toggleActive(u)}
                        style={{ color: u.isActive ? 'var(--orange-400)' : 'var(--green-500)' }}
                      >
                        {u.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      </button>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Delete"
                        onClick={() => setDeletingUser(u)}
                        style={{ color: 'var(--red-400)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><UserCheck size={28} /></div>
                      <div className="empty-state-title">No team leaders found</div>
                      <div className="empty-state-desc">Add a new team leader to get started</div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        title={editingUser ? 'Edit Team Leader' : 'Create Team Leader'}
        onClose={() => setShowForm(false)}
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingUser ? 'Save Changes' : 'Create Leader'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Full Name <span className="required">*</span></label>
            <input className="form-input" placeholder="John Doe" value={form.name} onChange={set('name')} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Email <span className="required">*</span></label>
            <input type="email" className="form-input" placeholder="leader@company.com" value={form.email} onChange={set('email')} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Contact No</label>
            <input className="form-input" placeholder="+91 99000 00000" value={form.contactNo} onChange={set('contactNo')} />
          </div>
          {!editingUser && (
            <div className="form-group">
              <label className="form-label">Password <span className="required">*</span></label>
              <input type="password" className="form-input" placeholder="Minimum 8 characters" value={form.password} onChange={set('password')} />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingUser}
        title="Delete Team Leader"
        message={`Delete "${deletingUser?.name}"? Their assigned clients will become unassigned.`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeletingUser(null)}
      />

      {/* Assign Client Modal */}
      {assigningLeader && (() => {
        const leaderClients = clients.filter(c => c.assignedLeaderId === assigningLeader.id);
        const unassignedClients = clients.filter(c => c.assignedLeaderId !== assigningLeader.id);
        
        return (
          <Modal
            isOpen={!!assigningLeader}
            title={`Assign Clients to ${assigningLeader.name}`}
            onClose={() => setAssigningLeader(null)}
            size="sm"
          >
            <div style={{ padding: 16 }}>
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">Assign New Client / Project</label>
                <select
                  className="form-input"
                  onChange={(e) => {
                    const clientId = e.target.value;
                    if (clientId) {
                      assignClientToLeader(clientId, assigningLeader.id, currentUser!.id, currentUser!.name);
                      addToast('success', 'Client assigned successfully!');
                      e.target.value = ''; // Reset select
                    }
                  }}
                >
                  <option value="">Choose a client to assign...</option>
                  {unassignedClients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.companyName} ({c.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>Currently Assigned Clients ({leaderClients.length})</label>
                {leaderClients.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--gray-500)', padding: 10, textAlign: 'center', border: '1px dashed var(--navy-600)', borderRadius: 6 }}>
                    No clients assigned yet
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
                    {leaderClients.map((c) => (
                      <div key={c.id} className="flex justify-between items-center" style={{ padding: '8px 10px', background: 'var(--navy-700)', border: '1px solid var(--navy-600)', borderRadius: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 500 }}>{c.companyName}</span>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '2px 8px', color: 'var(--red-600)', border: 'none', background: 'none' }}
                          onClick={() => {
                            assignClientToLeader(c.id, '', currentUser!.id, currentUser!.name);
                            addToast('info', 'Client unassigned.');
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Modal>
        );
      })()}
    </Layout>
  );
};

export default AdminTeamLeaders;
