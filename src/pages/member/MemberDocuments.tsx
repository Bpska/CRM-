import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle, AlertTriangle, Plus, X, FileText, Upload, Lock } from 'lucide-react';
import { Client } from '../../types';

const MemberDocuments: React.FC = () => {
  const { currentUser } = useAuth();
  const { getClientsForRole, getMemberAccessForClient, updateClient, addToast, assignments } = useCRM();

  const myClients = getClientsForRole(currentUser!.id, 'TEAM_MEMBER');
  const [selectedClientId, setSelectedClientId] = useState<string>(myClients[0]?.id || '');
  const [missingInput, setMissingInput] = useState('');
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [newDocName, setNewDocName] = useState('');

  const selectedClient = myClients.find((c) => c.id === selectedClientId);
  const myAccess = selectedClient ? getMemberAccessForClient(selectedClient.id, currentUser!.id) : null;

  const handleCheckDoc = (doc: string, checked: boolean) => {
    setCheckedDocs((prev) => ({ ...prev, [doc]: checked }));
    if (checked && selectedClient) {
      const newMissing = (selectedClient.missingDocuments || []).filter((d) => d !== doc);
      updateClient(selectedClient.id, { missingDocuments: newMissing });
      addToast('success', `"${doc}" marked as received for ${selectedClient.companyName}`);
    }
  };

  const addMissingDoc = () => {
    const val = missingInput.trim();
    if (!val || !selectedClient) return;
    if (!myAccess?.canAddMissing) { addToast('error', 'You do not have permission to add missing docs.'); return; }
    const existing = selectedClient.missingDocuments || [];
    if (!existing.includes(val)) {
      updateClient(selectedClient.id, { missingDocuments: [...existing, val] });
      addToast('success', `Added "${val}" to missing docs.`);
      setMissingInput('');
    }
  };

  const handleFakeUpload = (section: string) => {
    if (!myAccess?.canEditDocuments) {
      addToast('error', 'You do not have permission to upload documents.');
      return;
    }
    addToast('success', `Document uploaded to ${section} (demo mode).`);
  };

  return (
    <Layout title="Documents" subtitle="Manage client documents and missing docs">
      <div className="page-header">
        <div>
          <h1 className="page-title">Document Management</h1>
          <p className="page-description">View and update documents for your assigned clients</p>
        </div>
      </div>

      {myClients.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Lock size={28} /></div>
            <div className="empty-state-title">No clients accessible</div>
            <div className="empty-state-desc">Contact your Team Leader to get client access</div>
          </div>
        </div>
      ) : (
        <>
          {/* Client Selector */}
          <div className="card" style={{ padding: '16px 20px', marginBottom: 24 }}>
            <div className="form-group" style={{ maxWidth: 400 }}>
              <label className="form-label">Select Client</label>
              <select className="form-input" value={selectedClientId} onChange={(e) => setSelectedClientId(e.target.value)}>
                {myClients.map((c) => (
                  <option key={c.id} value={c.id}>{c.companyName}</option>
                ))}
              </select>
            </div>
          </div>

          {selectedClient && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 24 }}>
              {/* Missing Documents Checklist */}
              <div>
                <div className="card" style={{ marginBottom: 20 }}>
                  <div className="card-header">
                    <div>
                      <div className="card-title">
                        <AlertTriangle size={14} style={{ display: 'inline', marginRight: 6, color: 'var(--orange-400)' }} />
                        Missing Documents Checklist
                      </div>
                      <div className="card-subtitle">
                        {selectedClient.companyName}
                      </div>
                    </div>
                    {!myAccess?.canAddMissing && (
                      <span className="badge badge-warning" style={{ fontSize: 10 }}>
                        <Lock size={10} /> Read Only
                      </span>
                    )}
                  </div>

                  {selectedClient.missingDocuments && selectedClient.missingDocuments.length > 0 ? (
                    <>
                      <div className="checklist">
                        {selectedClient.missingDocuments.map((doc) => (
                          <div key={doc} className={`checklist-item ${checkedDocs[doc] ? 'checked' : ''}`}>
                            <input
                              type="checkbox"
                              id={`doc-${doc}`}
                              checked={!!checkedDocs[doc]}
                              onChange={(e) => handleCheckDoc(doc, e.target.checked)}
                              disabled={!myAccess?.canAddMissing}
                            />
                            <div style={{ flex: 1 }}>
                              <label htmlFor={`doc-${doc}`} className="checklist-label" style={{ cursor: 'pointer' }}>
                                {doc}
                              </label>
                              {myAccess?.canAddMissing && (
                                <input
                                  className="form-input"
                                  style={{ marginTop: 6, fontSize: 12, padding: '5px 10px' }}
                                  placeholder="Add comment..."
                                  value={comments[doc] || ''}
                                  onChange={(e) => setComments((prev) => ({ ...prev, [doc]: e.target.value }))}
                                />
                              )}
                            </div>
                            {checkedDocs[doc] && (
                              <CheckCircle size={14} style={{ color: 'var(--green-500)', flexShrink: 0 }} />
                            )}
                          </div>
                        ))}
                      </div>
                      {myAccess?.canAddMissing && (
                        <div className="alert alert-info" style={{ marginTop: 14, fontSize: 12 }}>
                          ✓ Check a document to mark it as received
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="empty-state" style={{ padding: '30px' }}>
                      <div className="empty-state-icon"><CheckCircle size={28} /></div>
                      <div className="empty-state-title" style={{ color: 'var(--green-500)' }}>All docs complete!</div>
                    </div>
                  )}

                  {/* Add new missing doc */}
                  {myAccess?.canAddMissing && (
                    <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                      <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>Flag New Missing Document</label>
                      <div className="flex gap-2">
                        <input
                          className="form-input"
                          style={{ flex: 1 }}
                          placeholder="Document name..."
                          value={missingInput}
                          onChange={(e) => setMissingInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') addMissingDoc(); }}
                        />
                        <button type="button" className="btn btn-orange btn-sm" onClick={addMissingDoc}>
                          <Plus size={14} /> Flag
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Documents Panel */}
              <div>
                {[
                  { label: 'Bank Documents', docs: selectedClient.bankDocuments, key: 'bankDocuments' },
                  { label: 'CC Documents', docs: selectedClient.ccDocuments, key: 'ccDocuments' },
                  { label: 'Other Documents', docs: selectedClient.otherDocuments, key: 'otherDocuments' },
                ].map(({ label, docs }) => (
                  <div key={label} className="card" style={{ marginBottom: 16 }}>
                    <div className="card-header" style={{ marginBottom: 14 }}>
                      <div className="card-title" style={{ fontSize: 14 }}>{label}</div>
                      {myAccess?.canEditDocuments && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleFakeUpload(label)}
                        >
                          <Upload size={13} /> Upload
                        </button>
                      )}
                    </div>
                    {docs && docs.length > 0 ? (
                      <div className="tags-container">
                        {docs.map((d) => (
                          <span key={d} className="tag">
                            <FileText size={11} style={{ flexShrink: 0 }} /> {d}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>No documents</span>
                    )}
                  </div>
                ))}

                {!myAccess?.canEditDocuments && (
                  <div className="alert alert-warning" style={{ fontSize: 12 }}>
                    <Lock size={14} style={{ flexShrink: 0 }} />
                    You don't have permission to upload documents for this client.
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

export default MemberDocuments;
