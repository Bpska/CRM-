import React from 'react';
import { Client } from '../../types';
import { useCRM } from '../../context/CRMContext';
import { X, Building2, Phone, Mail, MapPin, CheckCircle, XCircle, Edit2, FileText, AlertTriangle } from 'lucide-react';
import StatusBadge from '../shared/StatusBadge';

interface ClientDetailProps {
  client: Client;
  onClose: () => void;
  onEdit: () => void;
}

const ClientDetail: React.FC<ClientDetailProps> = ({ client, onClose, onEdit }) => {
  const { users, getAssignmentForClient } = useCRM();
  const assignment = getAssignmentForClient(client.id);
  const leader = users.find((u) => u.id === client.assignedLeaderId);

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });

  const Field = ({ label, value }: { label: string; value?: string | null }) => (
    <div className="detail-field">
      <div className="detail-field-label">{label}</div>
      <div className="detail-field-value">{value || <span style={{ color: 'var(--gray-600)' }}>—</span>}</div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center gap-3">
            <div style={{
              width: 42, height: 42, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--navy-600), var(--navy-500))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 800, color: 'var(--teal-400)'
            }}>
              {client.name[0]}
            </div>
            <div>
              <div className="modal-title">{client.companyName}</div>
              <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{client.name}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={client.status} />
            <button className="btn btn-secondary btn-sm" onClick={onEdit}><Edit2 size={13} /> Edit</button>
            <button className="modal-close" onClick={onClose}><X size={18} /></button>
          </div>
        </div>
        <div className="modal-body" style={{ paddingTop: 0 }}>
          {/* Identity */}
          <div className="detail-section" style={{ marginTop: 20 }}>
            <div className="detail-section-header"><Building2 size={14} /> Identity & Contact</div>
            <div className="detail-grid">
              <Field label="Full Name" value={client.name} />
              <Field label="Company" value={client.companyName} />
              <Field label="Email" value={client.email} />
              <Field label="Contact" value={client.contactNo} />
              <Field label="Address" value={client.address} />
              <div className="detail-field">
                <div className="detail-field-label">Gmail OTP</div>
                <div className="detail-field-value">
                  {client.gmailOtpVerified ? (
                    <span className="flex items-center gap-1" style={{ color: 'var(--green-500)', fontSize: 13 }}>
                      <CheckCircle size={14} /> Verified ({client.gmailId})
                    </span>
                  ) : (
                    <span className="flex items-center gap-1" style={{ color: 'var(--red-400)', fontSize: 13 }}>
                      <XCircle size={14} /> Not Verified
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Business Profile */}
          <div className="detail-section">
            <div className="detail-section-header"><FileText size={14} /> Business Profile</div>
            <div className="detail-grid">
              <Field label="Padmanava" value={client.padmanava} />
              <Field label="Grouping" value={client.grouping} />
              <Field label="Business Type" value={client.businessType} />
              <Field label="Industry" value={client.industry} />
              <Field label="Review Responsibility" value={client.reviewResponsibility} />
              <Field label="Assigned Leader" value={leader?.name} />
              <div className="detail-field" style={{ gridColumn: '1 / -1' }}>
                <div className="detail-field-label">Nature of Business</div>
                <div className="detail-field-value">{client.natureOfBusiness || '—'}</div>
              </div>
              <div className="detail-field" style={{ gridColumn: '1 / -1' }}>
                <div className="detail-field-label">Remarks</div>
                <div className="detail-field-value">{client.remarks || '—'}</div>
              </div>
            </div>
          </div>

          {/* Credentials & Reviews */}
          <div className="detail-section">
            <div className="detail-section-header"><Building2 size={14} /> Credentials & Reviews Status</div>
            <div className="detail-grid">
              <Field label="User ID net banking" value={client.netBankingUserId} />
              <Field label="Password" value={client.netBankingPassword ? '••••••••' : null} />
              <Field label="Sec Code" value={client.securityCode} />
              <Field label="Website" value={client.website} />
              <Field label="Sales Tax (Filer Type)" value={client.salesTaxFilerType} />
              <Field label="Review By" value={client.reviewBy} />
              <Field label="Review Until" value={client.reviewUntil ? formatDate(client.reviewUntil) : null} />
              <Field label="Payroll Updated Until" value={client.payrollUpdatedUntil ? formatDate(client.payrollUpdatedUntil) : null} />
              <Field label="Bank Updated Until" value={client.bankUpdatedUntil ? formatDate(client.bankUpdatedUntil) : null} />
            </div>
          </div>

          {/* Documents */}
          <div className="detail-section">
            <div className="detail-section-header"><FileText size={14} /> Documents</div>
            <div style={{ padding: '14px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
              {[
                { label: 'Bank Documents', docs: client.bankDocuments },
                { label: 'CC Documents', docs: client.ccDocuments },
                { label: 'Other Documents', docs: client.otherDocuments },
              ].map(({ label, docs }) => (
                <div key={label}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gray-600)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                    {label}
                  </div>
                  {docs && docs.length > 0 ? (
                    <div className="tags-container">
                      {docs.map((d) => <span key={d} className="tag">{d}</span>)}
                    </div>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>None uploaded</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Missing Documents */}
          {client.missingDocuments && client.missingDocuments.length > 0 && (
            <div className="alert alert-warning" style={{ marginTop: 4 }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Missing Documents:</strong>{' '}
                {client.missingDocuments.join(' · ')}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 16, marginTop: 16, fontSize: 12, color: 'var(--gray-600)' }}>
            <span>Created: {formatDate(client.createdAt)}</span>
            <span>Updated: {formatDate(client.updatedAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDetail;
