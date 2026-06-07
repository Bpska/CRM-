import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { User } from '../../types';
import Modal from '../../components/shared/Modal';
import ConfirmDialog from '../../components/shared/ConfirmDialog';

const LeaderTeam: React.FC = () => {
  const { currentUser } = useAuth();
  const { users, createUser, updateUser, deleteUser, deactivateUser, activateUser, addToast } = useCRM();

  const myMembers = users.filter((u) => u.role === 'TEAM_MEMBER' && u.teamLeaderId === currentUser!.id);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [form, setForm] = useState({ name: '', email: '', contactNo: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = myMembers.filter((m) => {
    const q = search.toLowerCase();
    return !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
  });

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
      addToast('success', `"${form.name}" updated.`);
    } else {
      createUser({
        name: form.name, email: form.email, contactNo: form.contactNo,
        role: 'TEAM_MEMBER', isActive: true, teamLeaderId: currentUser!.id,
      });
      addToast('success', `Team member "${form.name}" created. Welcome email sent.`);
    }
    setShowForm(false);
  };

  const handleDelete = () => {
    if (!deletingUser) return;
    deleteUser(deletingUser.id);
    addToast('success', `"${deletingUser.name}" removed from team.`);
    setDeletingUser(null);
  };

  const toggleActive = (u: User) => {
    if (u.isActive) { deactivateUser(u.id); addToast('info', `${u.name} deactivated.`); }
    else { activateUser(u.id); addToast('success', `${u.name} activated.`); }
  };

  return (
    <Layout title="My Team" subtitle="Manage your team members">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Team</h1>
          <p className="page-description">{myMembers.length} members in your team</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="add-team-member-btn">
          <Plus size={16} /> Add Member
        </button>
      </div>

      <div className="card" style={{ padding: '14px 20px', marginBottom: 20 }}>
        <div className="search-box" style={{ maxWidth: 360 }}>
          <Search size={16} className="search-icon" />
          <input className="form-input" placeholder="Search members..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Plus size={28} /></div>
            <div className="empty-state-title">No team members yet</div>
            <div className="empty-state-desc">Add your first team member to get started</div>
            <button className="btn btn-primary" onClick={openCreate}>Add First Member</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {filtered.map((m) => (
            <div key={m.id} className="card" style={{ padding: 20 }}>
              <div className="flex items-center gap-3" style={{ marginBottom: 16 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #8b5cf6, var(--navy-600))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, fontWeight: 800, color: 'white', flexShrink: 0,
                }}>
                  {m.name[0]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: 'var(--gray-100)', fontSize: 15 }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{m.email}</div>
                </div>
                <span className={`badge ${m.isActive ? 'badge-active' : 'badge-inactive'}`}>
                  <span className="badge-dot" />{m.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              {m.contactNo && (
                <div style={{ fontSize: 13, color: 'var(--gray-400)', marginBottom: 14 }}>
                  📱 {m.contactNo}
                </div>
              )}

              <div style={{ fontSize: 12, color: 'var(--gray-600)', marginBottom: 14 }}>
                Joined {new Date(m.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>

              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm flex-1" onClick={() => openEdit(m)}>
                  <Edit2 size={13} /> Edit
                </button>
                <button
                  className="btn btn-sm"
                  style={{
                    background: m.isActive ? 'rgba(249,115,22,0.1)' : 'rgba(34,197,94,0.1)',
                    color: m.isActive ? 'var(--orange-400)' : 'var(--green-500)',
                    border: `1px solid ${m.isActive ? 'rgba(249,115,22,0.2)' : 'rgba(34,197,94,0.2)'}`,
                  }}
                  onClick={() => toggleActive(m)}
                >
                  {m.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                  {m.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ color: 'var(--red-400)' }}
                  onClick={() => setDeletingUser(m)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={showForm}
        title={editingUser ? 'Edit Member' : 'Add Team Member'}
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
          {!editingUser && (
            <div className="form-group">
              <label className="form-label">Initial Password <span className="required">*</span></label>
              <input type="password" className="form-input" placeholder="Minimum 8 characters" value={form.password} onChange={set('password')} />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingUser}
        title="Remove Team Member"
        message={`Remove "${deletingUser?.name}" from your team? Their client access will be revoked.`}
        confirmText="Remove"
        onConfirm={handleDelete}
        onCancel={() => setDeletingUser(null)}
      />
    </Layout>
  );
};

export default LeaderTeam;
