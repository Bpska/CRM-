import React from 'react';
import { ClientStatus } from '../../types';

interface StatusBadgeProps {
  status: ClientStatus | 'active' | 'inactive' | boolean | string;
  label?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label }) => {
  let cls = '';
  let dot = '';
  let text = label || String(status);

  const s = String(status).toUpperCase();

  switch (s) {
    case 'ACTIVE':
    case 'TRUE':
      cls = 'badge badge-active';
      text = label || (s === 'TRUE' ? 'Verified' : 'Active');
      break;
    case 'ONBOARDING':
      cls = 'badge badge-onboarding';
      text = label || 'Onboarding';
      break;
    case 'INACTIVE':
    case 'FALSE':
      cls = 'badge badge-inactive';
      text = label || (s === 'FALSE' ? 'Not Verified' : 'Inactive');
      break;
    case 'COMPLETED':
      cls = 'badge badge-completed';
      text = label || 'Completed';
      break;
    default:
      cls = 'badge badge-warning';
  }

  return (
    <span className={cls}>
      <span className="badge-dot" />
      {text}
    </span>
  );
};

export default StatusBadge;
