import React from 'react';
import { useCRM } from '../../context/CRMContext';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const iconMap = {
  success: <CheckCircle size={16} className="text-green" />,
  error: <XCircle size={16} className="text-red" />,
  warning: <AlertCircle size={16} className="text-orange" />,
  info: <Info size={16} className="text-teal" />,
};

const Toast: React.FC = () => {
  const { toasts, removeToast } = useCRM();

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast-${toast.type}`}
          onClick={() => removeToast(toast.id)}
        >
          <span className="toast-icon">{iconMap[toast.type]}</span>
          <span style={{ flex: 1 }}>{toast.message}</span>
          <X size={14} style={{ color: 'var(--gray-600)', flexShrink: 0 }} />
        </div>
      ))}
    </div>
  );
};

export default Toast;
