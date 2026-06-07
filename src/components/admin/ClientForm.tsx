import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Client } from '../../types';
import { Send, CheckCircle, Plus, X } from 'lucide-react';

interface ClientFormProps {
  client: Client | null;
  onClose: () => void;
}

const businessTypes = ['Proprietorship', 'Partnership', 'LLP', 'Pvt Ltd', 'Public Ltd'];
const industries = ['IT', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Other'];
const statuses = ['ONBOARDING', 'ACTIVE', 'INACTIVE', 'COMPLETED'];

// Separate component to avoid hook-in-callback violation
interface DocSectionProps {
  label: string;
  docs: string[];
  setDocs: React.Dispatch<React.SetStateAction<string[]>>;
  isMissing?: boolean;
}

const DocSection: React.FC<DocSectionProps> = ({ label, docs, setDocs, isMissing = false }) => {
  const [docInput, setDocInput] = useState('');

  const addDoc = () => {
    const val = docInput.trim();
    if (val && !docs.includes(val)) {
      setDocs([...docs, val]);
      setDocInput('');
    }
  };

  const removeDoc = (tag: string) => setDocs((prev) => prev.filter((d) => d !== tag));

  return (
    <div className="form-group full-width" style={{ marginBottom: 16 }}>
      <label className="form-label">{label}</label>
      <div className="flex gap-2" style={{ marginBottom: 8 }}>
        <input
          className="form-input"
          style={{ flex: 1 }}
          placeholder={`Add ${label.toLowerCase()} name and press Enter`}
          value={docInput}
          onChange={(e) => setDocInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addDoc(); } }}
        />
        <button type="button" className="btn btn-secondary btn-sm" onClick={addDoc}>
          <Plus size={14} />
        </button>
      </div>
      <div className="tags-container">
        {docs.map((d) => (
          <span key={d} className={`tag ${isMissing ? 'tag-missing' : ''}`}>
            {d}
            <button type="button" className="tag-remove" onClick={() => removeDoc(d)}>
              <X size={12} />
            </button>
          </span>
        ))}
        {docs.length === 0 && <span style={{ fontSize: 12, color: 'var(--gray-600)' }}>No {label.toLowerCase()} added</span>}
      </div>
    </div>
  );
};

const ClientForm: React.FC<ClientFormProps> = ({ client, onClose }) => {
  const { createClient, updateClient, addToast, users } = useCRM();
  const { currentUser } = useAuth();

  const isEdit = !!client;

  const [form, setForm] = useState({
    name: client?.name || '',
    companyName: client?.companyName || '',
    address: client?.address || '',
    email: client?.email || '',
    contactNo: client?.contactNo || '',
    gmailId: client?.gmailId || '',
    padmanava: client?.padmanava || '',
    grouping: client?.grouping || '',
    businessType: client?.businessType || '',
    industry: client?.industry || '',
    reviewResponsibility: client?.reviewResponsibility || '',
    natureOfBusiness: client?.natureOfBusiness || '',
    remarks: client?.remarks || '',
    status: client?.status || 'ONBOARDING',
    netBankingUserId: client?.netBankingUserId || '',
    netBankingPassword: client?.netBankingPassword || '',
    securityCode: client?.securityCode || '',
    website: client?.website || '',
    salesTaxFilerType: client?.salesTaxFilerType || '',
    reviewBy: client?.reviewBy || '',
    reviewUntil: client?.reviewUntil || '',
    payrollUpdatedUntil: client?.payrollUpdatedUntil || '',
    bankUpdatedUntil: client?.bankUpdatedUntil || '',
  });

  const [gmailOtpVerified, setGmailOtpVerified] = useState(client?.gmailOtpVerified || false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [otpError, setOtpError] = useState('');

  const [missingDocs, setMissingDocs] = useState<string[]>(client?.missingDocuments || []);
  const [bankDocs, setBankDocs] = useState<string[]>(client?.bankDocuments || []);
  const [ccDocs, setCcDocs] = useState<string[]>(client?.ccDocuments || []);
  const [otherDocs, setOtherDocs] = useState<string[]>(client?.otherDocuments || []);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'identity' | 'business' | 'credentials' | 'documents'>('identity');

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name) e.name = 'Full name is required';
    if (!form.companyName) e.companyName = 'Company name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.contactNo) e.contactNo = 'Contact number is required';
    if (!form.address) e.address = 'Address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSendOtp = () => {
    if (!form.gmailId) { setOtpError('Enter Gmail ID first'); return; }
    setOtpSent(true);
    setOtpError('');
    addToast('info', `OTP sent to ${form.gmailId}`);
  };

  const handleVerifyOtp = () => {
    if (otpValue.length === 6) {
      setGmailOtpVerified(true);
      setOtpError('');
      addToast('success', 'Gmail OTP verified successfully!');
    } else {
      setOtpError('Invalid OTP. Use any 6-digit code.');
    }
  };

  const handleSubmit = () => {
    if (!validate()) { setActiveTab('identity'); return; }

    const payload = {
      ...form,
      gmailOtpVerified,
      bankDocuments: bankDocs,
      ccDocuments: ccDocs,
      otherDocuments: otherDocs,
      missingDocuments: missingDocs,
      assignedLeaderId: client?.assignedLeaderId,
    };

    if (isEdit && client) {
      updateClient(client.id, payload);
      addToast('success', `Client "${form.companyName}" updated successfully.`);
    } else {
      createClient(payload as any);
      addToast('success', `Client "${form.companyName}" created successfully.`);
    }
    onClose();
  };

  const tabBtn = (tab: typeof activeTab, label: string) => (
    <button
      type="button"
      className={`tab ${activeTab === tab ? 'active' : ''}`}
      onClick={() => setActiveTab(tab)}
    >
      {label}
    </button>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Client' : 'New Client Onboarding'}</span>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body" style={{ paddingTop: 16 }}>
          <div className="tabs">
            {tabBtn('identity', '1. Identity')}
            {tabBtn('business', '2. Business Profile')}
            {tabBtn('credentials', '3. Credentials & Reviews')}
            {tabBtn('documents', '4. Documents')}
          </div>

          {/* TAB 1: Identity */}
          {activeTab === 'identity' && (
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name <span className="required">*</span></label>
                <input className="form-input" placeholder="John Doe" value={form.name} onChange={set('name')} />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Company Name <span className="required">*</span></label>
                <input className="form-input" placeholder="Acme Corp Pvt Ltd" value={form.companyName} onChange={set('companyName')} />
                {errors.companyName && <span className="form-error">{errors.companyName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Email ID <span className="required">*</span></label>
                <input type="email" className="form-input" placeholder="contact@company.com" value={form.email} onChange={set('email')} />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Contact No <span className="required">*</span></label>
                <input className="form-input" placeholder="+91 99000 00000" value={form.contactNo} onChange={set('contactNo')} />
                {errors.contactNo && <span className="form-error">{errors.contactNo}</span>}
              </div>
              <div className="form-group full-width">
                <label className="form-label">Address <span className="required">*</span></label>
                <textarea className="form-input" rows={2} placeholder="Full address..." value={form.address} onChange={set('address')} />
                {errors.address && <span className="form-error">{errors.address}</span>}
              </div>

              {/* OTP Section */}
              <div className="form-group full-width">
                <label className="form-label">Gmail ID (for Digital Signature OTP)</label>
                <div className="otp-flow">
                  <input
                    className="form-input"
                    style={{ flex: 1 }}
                    placeholder="client@gmail.com"
                    value={form.gmailId}
                    onChange={set('gmailId')}
                    disabled={gmailOtpVerified}
                  />
                  {!gmailOtpVerified && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleSendOtp}>
                      <Send size={13} /> Send OTP
                    </button>
                  )}
                </div>
                {otpSent && !gmailOtpVerified && (
                  <div className="otp-flow" style={{ marginTop: 10 }}>
                    <input
                      className="form-input"
                      style={{ flex: 1 }}
                      placeholder="Enter 6-digit OTP"
                      value={otpValue}
                      onChange={(e) => setOtpValue(e.target.value)}
                      maxLength={6}
                    />
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleVerifyOtp}>
                      Verify OTP
                    </button>
                  </div>
                )}
                {otpError && <span className="form-error">{otpError}</span>}
                {gmailOtpVerified && (
                  <div className="otp-verified" style={{ marginTop: 8 }}>
                    <CheckCircle size={16} /> Gmail OTP Verified
                  </div>
                )}
                {otpSent && !gmailOtpVerified && (
                  <span className="form-hint">Hint: use any 6-digit code in demo mode</span>
                )}
              </div>

              {isEdit && (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-input" value={form.status} onChange={set('status')}>
                    {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Business Profile */}
          {activeTab === 'business' && (
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Padmanava</label>
                <input className="form-input" placeholder="PN-2024-001" value={form.padmanava} onChange={set('padmanava')} />
              </div>
              <div className="form-group">
                <label className="form-label">Grouping</label>
                <input className="form-input" placeholder="Technology, Finance..." value={form.grouping} onChange={set('grouping')} />
              </div>
              <div className="form-group">
                <label className="form-label">Business Type</label>
                <select className="form-input" value={form.businessType} onChange={set('businessType')}>
                  <option value="">Select type...</option>
                  {businessTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Industry</label>
                <select className="form-input" value={form.industry} onChange={set('industry')}>
                  <option value="">Select industry...</option>
                  {industries.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div className="form-group full-width">
                <label className="form-label">Review Responsibility</label>
                <input className="form-input" placeholder="Person responsible for review" value={form.reviewResponsibility} onChange={set('reviewResponsibility')} />
              </div>
              <div className="form-group full-width">
                <label className="form-label">Nature of Business</label>
                <textarea className="form-input" rows={3} placeholder="Describe the nature of business..." value={form.natureOfBusiness} onChange={set('natureOfBusiness')} />
              </div>
              <div className="form-group full-width">
                <label className="form-label">Remarks / Comments</label>
                <textarea className="form-input" rows={3} placeholder="Any additional remarks..." value={form.remarks} onChange={set('remarks')} />
              </div>
            </div>
          )}

          {/* TAB 3: Credentials & Reviews */}
          {activeTab === 'credentials' && (
            <div className="form-grid">
              <div className="form-section-title full-width" style={{ gridColumn: '1/-1', margin: '12px 0 6px', fontSize: 13, borderBottom: '1px solid var(--navy-600)', paddingBottom: 6 }}>
                Net Banking Credentials
              </div>
              <div className="form-group">
                <label className="form-label">User ID net banking</label>
                <input className="form-input" placeholder="Net Banking User ID" value={form.netBankingUserId} onChange={set('netBankingUserId')} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" placeholder="Net Banking Password" value={form.netBankingPassword} onChange={set('netBankingPassword')} />
              </div>
              <div className="form-group">
                <label className="form-label">Sec Code</label>
                <input className="form-input" placeholder="Security Code" value={form.securityCode} onChange={set('securityCode')} />
              </div>
              <div className="form-group">
                <label className="form-label">Website</label>
                <input className="form-input" placeholder="https://clientwebsite.com" value={form.website} onChange={set('website')} />
              </div>

              <div className="form-section-title full-width" style={{ gridColumn: '1/-1', margin: '20px 0 6px', fontSize: 13, borderBottom: '1px solid var(--navy-600)', paddingBottom: 6 }}>
                Taxes & Reviews Status
              </div>
              <div className="form-group">
                <label className="form-label">Sales Tax (Filer Type)</label>
                <select className="form-input" value={form.salesTaxFilerType} onChange={set('salesTaxFilerType')}>
                  <option value="">Select Filer Type...</option>
                  <option value="Filer">Filer</option>
                  <option value="Non-Filer">Non-Filer</option>
                  <option value="Active">Active</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Exempt">Exempt</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Review By</label>
                <select className="form-input" value={form.reviewBy} onChange={set('reviewBy')}>
                  <option value="">Select Reviewer...</option>
                  {users.filter(u => u.role !== 'SUPER_ADMIN').map((u) => (
                    <option key={u.id} value={u.name}>{u.name} ({u.role.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Review Until</label>
                <input className="form-input" type="date" value={form.reviewUntil} onChange={set('reviewUntil')} />
              </div>
              <div className="form-group">
                <label className="form-label">Payroll Updated Until</label>
                <input className="form-input" type="date" value={form.payrollUpdatedUntil} onChange={set('payrollUpdatedUntil')} />
              </div>
              <div className="form-group">
                <label className="form-label">Bank Updated Until</label>
                <input className="form-input" type="date" value={form.bankUpdatedUntil} onChange={set('bankUpdatedUntil')} />
              </div>
            </div>
          )}

          {/* TAB 4: Documents */}
          {activeTab === 'documents' && (
            <div>
              <DocSection label="Bank Documents" docs={bankDocs} setDocs={setBankDocs} />
              <DocSection label="CC Documents" docs={ccDocs} setDocs={setCcDocs} />
              <DocSection label="Other Documents" docs={otherDocs} setDocs={setOtherDocs} />
              <DocSection label="Missing Documents" docs={missingDocs} setDocs={setMissingDocs} isMissing />
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          {activeTab !== 'identity' && (
            <button className="btn btn-secondary" onClick={() => {
              if (activeTab === 'documents') setActiveTab('credentials');
              else if (activeTab === 'credentials') setActiveTab('business');
              else setActiveTab('identity');
            }}>
              ← Previous
            </button>
          )}
          {activeTab !== 'documents' ? (
            <button className="btn btn-primary" onClick={() => {
              if (activeTab === 'identity') setActiveTab('business');
              else if (activeTab === 'business') setActiveTab('credentials');
              else setActiveTab('documents');
            }}>
              Next →
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleSubmit}>
              {isEdit ? 'Save Changes' : 'Submit & Onboard'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientForm;
