import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Key, Users, ChevronDown, ChevronUp, Plus, X } from 'lucide-react';
import { Client, User, MemberAccess } from '../../types';

const LeaderAssignAccess: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    getClientsForRole, getMembersForLeader, getAssignmentForClient,
    grantMemberAccess, revokeMemberAccess, updateMemberAccess, users,
  } = useCRM();

  const myClients = getClientsForRole(currentUser!.id, 'TEAM_LEADER');
  const myMembers = getMembersForLeader(currentUser!.id);
  const [expandedClientId, setExpandedClientId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState<{ clientId: string; assignmentId: string } | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [newAccess, setNewAccess] = useState({ canView: true, canEditDocuments: false, canAddMissing: true });

  const toggle = (clientId: string) => {
    setExpandedClientId((prev) => (prev === clientId ? null : clientId));
  };

  const handleAddAccess = () => {
    if (!showAddModal || !selectedMemberId) return;
    grantMemberAccess(showAddModal.assignmentId, selectedMemberId, newAccess, currentUser!.id, currentUser!.name);
    setShowAddModal(null);
    setSelectedMemberId('');
    setNewAccess({ canView: true, canEditDocuments: false, canAddMissing: true });
  };

  const handleToggleAccess = (assignmentId: string, memberId: string, field: keyof MemberAccess, value: boolean) => {
    updateMemberAccess(assignmentId, memberId, { [field]: value });
  };

  const handleRevoke = (assignmentId: string, memberId: string) => {
    revokeMemberAccess(assignmentId, memberId, currentUser!.id, currentUser!.name);
  };

  const Toggle = ({
    checked,
    onChange,
  }: {
    checked: boolean;
    onChange: (val: boolean) => void;
  }) => (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-slider" />
    </label>
  );

  return (
    <Layout title="Assign Access" subtitle="Grant client access to team members">
      <div className="page-header">
        <div>
          <h1 className="page-title">Assign Client Access</h1>
          <p className="page-description">Control which team members can access which clients</p>
        </div>
      </div>

      {myClients.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Key size={28} /></div>
            <div className="empty-state-title">No clients assigned</div>
            <div className="empty-state-desc">You need clients assigned to you first</div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {myClients.map((client) => {
            const assignment = getAssignmentForClient(client.id);
            const isExpanded = expandedClientId === client.id;
            const accessList = assignment?.memberAccess || [];

            return (
              <div key={client.id} className="card" style={{ padding: 0 }}>
                {/* Client Header */}
                <div
                  className="flex items-center gap-3"
                  style={{
                    padding: '16px 20px', cursor: 'pointer',
                    borderBottom: isExpanded ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  }}
                  onClick={() => toggle(client.id)}
                >
                  <div style={{
                    width: 40, height: 40, borderRadius: 8,
                    background: 'linear-gradient(135deg, var(--navy-600), var(--teal-600))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, fontWeight: 700, color: 'white', flexShrink: 0,
                  }}>
                    {client.name[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: 'var(--gray-100)' }}>{client.companyName}</div>
                    <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                      {accessList.length} member{accessList.length !== 1 ? 's' : ''} with access
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {!assignment && (
                      <span className="badge badge-warning" style={{ fontSize: 10 }}>Not Assigned</span>
                    )}
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ padding: '16px 20px' }}>
                    {!assignment ? (
                      <div className="alert alert-warning" style={{ fontSize: 12 }}>
                        This client has no assignment record. Contact Super Admin.
                      </div>
                    ) : (
                      <>
                        {/* Existing access */}
                        {accessList.length > 0 ? (
                          <div style={{ marginBottom: 16 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>
                              Current Access
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                              {accessList.map((access) => {
                                const member = users.find((u) => u.id === access.memberId);
                                if (!member) return null;
                                return (
                                  <div key={access.memberId} style={{
                                    padding: '14px 16px', borderRadius: 8,
                                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                                  }}>
                                    <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
                                      <div style={{
                                        width: 32, height: 32, borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #8b5cf6, var(--navy-600))',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: 13, fontWeight: 700, color: 'white',
                                      }}>
                                        {member.name[0]}
                                      </div>
                                      <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, color: 'var(--gray-200)', fontSize: 13 }}>{member.name}</div>
                                        <div style={{ fontSize: 11, color: 'var(--gray-600)' }}>{member.email}</div>
                                      </div>
                                      <button
                                        className="btn btn-sm"
                                        style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--red-400)', border: '1px solid rgba(239,68,68,0.2)' }}
                                        onClick={() => handleRevoke(assignment.id, access.memberId)}
                                      >
                                        <X size={12} /> Revoke
                                      </button>
                                    </div>
                                    <div className="permission-grid">
                                      {[
                                        { key: 'canView', label: 'Can View', desc: 'View client profile' },
                                        { key: 'canEditDocuments', label: 'Can Edit Documents', desc: 'Upload / modify documents' },
                                        { key: 'canAddMissing', label: 'Manage Missing Docs', desc: 'Add or resolve missing docs' },
                                      ].map(({ key, label, desc }) => (
                                        <div key={key} className="permission-item">
                                          <div className="permission-info">
                                            <div className="permission-label">{label}</div>
                                            <div className="permission-desc">{desc}</div>
                                          </div>
                                          <Toggle
                                            checked={(access as any)[key]}
                                            onChange={(val) => handleToggleAccess(assignment.id, access.memberId, key as keyof MemberAccess, val)}
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="alert alert-info" style={{ fontSize: 12, marginBottom: 16 }}>
                            No team members have access to this client yet.
                          </div>
                        )}

                        {/* Add member */}
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setShowAddModal({ clientId: client.id, assignmentId: assignment.id });
                            setSelectedMemberId('');
                          }}
                        >
                          <Plus size={14} /> Grant Access to Member
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Access Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(null)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Grant Member Access</span>
              <button className="modal-close" onClick={() => setShowAddModal(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">Select Team Member</label>
                <select
                  className="form-input"
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                >
                  <option value="">Choose member...</option>
                  {myMembers
                    .filter((m) => {
                      const assignment = getAssignmentForClient(showAddModal.clientId);
                      return !assignment?.memberAccess.some((a) => a.memberId === m.id);
                    })
                    .map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
              </div>
              <div className="permission-grid">
                {[
                  { key: 'canView', label: 'Can View', desc: 'View client profile and details' },
                  { key: 'canEditDocuments', label: 'Can Edit Documents', desc: 'Upload and manage documents' },
                  { key: 'canAddMissing', label: 'Manage Missing Docs', desc: 'Add or resolve missing docs' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="permission-item">
                    <div className="permission-info">
                      <div className="permission-label">{label}</div>
                      <div className="permission-desc">{desc}</div>
                    </div>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={(newAccess as any)[key]}
                        onChange={(e) => setNewAccess((prev) => ({ ...prev, [key]: e.target.checked }))}
                      />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddAccess} disabled={!selectedMemberId}>
                Grant Access
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default LeaderAssignAccess;
