import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { Plus, Edit2, Trash2, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { User } from '../../types';
import ConfirmDialog from '../../components/shared/ConfirmDialog';
import Modal from '../../components/shared/Modal';

const AdminTeamMembers: React.FC = () => {
  const { users, createUser, updateUser, deleteUser, deactivateUser, activateUser, addToast } = useCRM();

  const members = users.filter((u) => u.role === 'TEAM_MEMBER');
  const leaders = users.filter((u) => u.role === 'TEAM_LEADER');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [form, setForm] = useState({ name: '', email: '', contactNo: '', teamLeaderId: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = members.filter((m) => {
    const q = search.toLowerCase();
    return !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
    setForm({ name: '', email: '', contactNo: '', teamLeaderId: '', password: '' });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setForm({ name: u.name, email: u.email, contactNo: u.contactNo || '', teamLeaderId: u.teamLeaderId || '', password: '' });
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (editingUser) {
      updateUser(editingUser.id, { name: form.name, email: form.email, contactNo: form.contactNo, teamLeaderId: form.teamLeaderId });
      addToast('success', `Team Member "${form.name}" updated.`);
    } else {
      createUser({ name: form.name, email: form.email, contactNo: form.contactNo, role: 'TEAM_MEMBER', isActive: true, teamLeaderId: form.teamLeaderId });
      addToast('success', `Team Member "${form.name}" created.`);
    }
    setShowForm(false);
  };

  const handleDelete = () => {
    if (!deletingUser) return;
    deleteUser(deletingUser.id);
    addToast('success', `Team Member "${deletingUser.name}" deleted.`);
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
    <Layout title="Team Members" subtitle="Manage all team member accounts">
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Members</h1>
          <p className="page-description">{members.length} team members registered</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="add-member-btn">
          <Plus size={16} /> New Team Member
        </button>
      </div>

      <div className="card" style={{ padding: '14px 20px', marginBottom: 20 }}>
        <div className="search-box" style={{ maxWidth: 360 }}>
          <Search size={16} className="search-icon" />
          <input className="form-input" placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Contact</th>
                <th>Team Leader</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const leader = leaders.find((l) => l.id === u.teamLeaderId);
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div style={{
                          width: 36, height: 36, borderRadius: 8,
                          background: 'linear-gradient(135deg, #8b5cf6, var(--navy-600))',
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
                      {leader ? (
                        <span style={{ fontSize: 13, color: 'var(--teal-400)' }}>{leader.name}</span>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>Unassigned</span>
                      )}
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
                        <button className="btn btn-ghost btn-icon btn-sm" title="Edit" onClick={() => openEdit(u)}><Edit2 size={14} /></button>
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                          onClick={() => toggleActive(u)}
                          style={{ color: u.isActive ? 'var(--orange-400)' : 'var(--green-500)' }}
                        >
                          {u.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        </button>
                        <button className="btn btn-ghost btn-icon btn-sm" title="Delete" onClick={() => setDeletingUser(u)} style={{ color: 'var(--red-400)' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={6}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><Search size={28} /></div>
                    <div className="empty-state-title">No team members found</div>
                  </div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={showForm}
        title={editingUser ? 'Edit Team Member' : 'Create Team Member'}
        onClose={() => setShowForm(false)}
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit}>{editingUser ? 'Save' : 'Create'}</button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Full Name <span className="required">*</span></label>
            <input className="form-input" placeholder="Jane Smith" value={form.name} onChange={set('name')} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Email <span className="required">*</span></label>
            <input type="email" className="form-input" placeholder="member@company.com" value={form.email} onChange={set('email')} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Contact No</label>
            <input className="form-input" placeholder="+91 99000 00000" value={form.contactNo} onChange={set('contactNo')} />
          </div>
          <div className="form-group">
            <label className="form-label">Assign to Team Leader</label>
            <select className="form-input" value={form.teamLeaderId} onChange={set('teamLeaderId')}>
              <option value="">No leader assigned</option>
              {leaders.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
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
        title="Delete Team Member"
        message={`Delete "${deletingUser?.name}"? This cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeletingUser(null)}
      />
    </Layout>
  );
};

export default AdminTeamMembers;
