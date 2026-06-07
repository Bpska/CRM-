import React, { useState } from 'react';
import Layout from '../../components/shared/Layout';
import { Settings, Mail, Shield, Globe, Clock } from 'lucide-react';

const AdminSettings: React.FC = () => {
  const [smtp, setSmtp] = useState({ host: 'smtp.gmail.com', port: '587', email: 'crm@logisaar.com', name: 'LogiSaar CRM' });
  const [otpTtl, setOtpTtl] = useState('5');
  const [company, setCompany] = useState({ name: 'LogiSaar Services', website: 'https://logisaar.com', contact: '+91 98765 43210' });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <Layout title="Settings" subtitle="System configuration">
      <div className="page-header">
        <div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-description">Configure SMTP, OTP, and company details</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          {saved ? '✓ Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="settings-grid">
        {/* SMTP Config */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Email / SMTP Configuration</div>
              <div className="card-subtitle">Nodemailer + Gmail SMTP settings</div>
            </div>
            <Mail size={18} style={{ color: 'var(--teal-400)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">SMTP Host</label>
              <input className="form-input" value={smtp.host} onChange={(e) => setSmtp({ ...smtp, host: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">SMTP Port</label>
              <input className="form-input" value={smtp.port} onChange={(e) => setSmtp({ ...smtp, port: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">From Email</label>
              <input type="email" className="form-input" value={smtp.email} onChange={(e) => setSmtp({ ...smtp, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Sender Name</label>
              <input className="form-input" value={smtp.name} onChange={(e) => setSmtp({ ...smtp, name: e.target.value })} />
            </div>
          </div>
        </div>

        {/* OTP Settings */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">OTP Settings</div>
              <div className="card-subtitle">Digital signature OTP configuration</div>
            </div>
            <Shield size={18} style={{ color: 'var(--teal-400)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">OTP Validity (minutes)</label>
              <input type="number" className="form-input" value={otpTtl} onChange={(e) => setOtpTtl(e.target.value)} min={1} max={60} />
              <span className="form-hint">Recommended: 5 minutes for security</span>
            </div>
            <div className="alert alert-info">
              <Shield size={14} style={{ flexShrink: 0 }} />
              <span>OTP is 6-digit and sent via Gmail SMTP to client's registered email.</span>
            </div>
            <div className="form-group">
              <label className="form-label">Rate Limiting</label>
              <input className="form-input" value="5 attempts / 15 minutes" disabled />
              <span className="form-hint">Fixed security policy — cannot be changed</span>
            </div>
          </div>
        </div>

        {/* Company Info */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Company Information</div>
              <div className="card-subtitle">Shown in emails and reports</div>
            </div>
            <Globe size={18} style={{ color: 'var(--teal-400)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input className="form-input" value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Website</label>
              <input type="url" className="form-input" value={company.website} onChange={(e) => setCompany({ ...company, website: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input className="form-input" value={company.contact} onChange={(e) => setCompany({ ...company, contact: e.target.value })} />
            </div>
          </div>
        </div>

        {/* Security Info */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Security Policy</div>
              <div className="card-subtitle">Current security configuration</div>
            </div>
            <Shield size={18} style={{ color: 'var(--teal-400)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Password Hashing', value: 'bcrypt (salt 12)', icon: '🔐' },
              { label: 'JWT Algorithm', value: 'HS256 (RS256 in production)', icon: '🎫' },
              { label: 'JWT Expiry', value: '8 hours (refresh: 7 days)', icon: '⏱️' },
              { label: 'Login Rate Limit', value: '5 attempts / 15 minutes', icon: '🛡️' },
              { label: 'File Upload Limit', value: '10 MB per file', icon: '📁' },
              { label: 'CORS Policy', value: 'Frontend domain only', icon: '🌐' },
            ].map(({ label, value, icon }) => (
              <div key={label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 14px', background: 'rgba(255,255,255,0.03)',
                borderRadius: 6, border: '1px solid rgba(255,255,255,0.06)',
              }}>
                <span style={{ fontSize: 13, color: 'var(--gray-400)' }}>
                  {icon} {label}
                </span>
                <span style={{ fontSize: 12, color: 'var(--gray-600)', fontFamily: 'monospace' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminSettings;
