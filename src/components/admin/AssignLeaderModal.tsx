import React, { useState } from 'react';
import Modal from '../shared/Modal';
import { Client } from '../../types';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';

interface AssignLeaderModalProps {
  client: Client;
  onClose: () => void;
}

const AssignLeaderModal: React.FC<AssignLeaderModalProps> = ({ client, onClose }) => {
  const { users, assignClientToLeader, clients } = useCRM();
  const { currentUser } = useAuth();
  const leaders = users.filter((u) => u.role === 'TEAM_LEADER' && u.isActive);
  const [selectedLeader, setSelectedLeader] = useState(client.assignedLeaderId || '');

  const handleAssign = () => {
    if (!selectedLeader) return;
    assignClientToLeader(client.id, selectedLeader, currentUser!.id, currentUser!.name);
    onClose();
  };

  const assignedClients = clients.filter((c) => c.assignedLeaderId === selectedLeader);

  return (
    <Modal
      isOpen
      title={`Assign Leader — ${client.companyName}`}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAssign} disabled={!selectedLeader}>
            Assign
          </button>
        </>
      }
    >
      <div className="form-group">
        <label className="form-label">Select Team Leader</label>
        <select
          className="form-input"
          value={selectedLeader}
          onChange={(e) => setSelectedLeader(e.target.value)}
        >
          <option value="">Choose a leader...</option>
          {leaders.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name} ({l.email})
            </option>
          ))}
        </select>
      </div>

      {selectedLeader && (
        <div className="form-group" style={{ marginTop: 12 }}>
          <label className="form-label">Clients Already Assigned ({assignedClients.length})</label>
          <select className="form-input" disabled>
            {assignedClients.length === 0 ? (
              <option>No clients assigned to this leader yet</option>
            ) : (
              assignedClients.map((ac) => (
                <option key={ac.id}>{ac.companyName} ({ac.name})</option>
              ))
            )}
          </select>
        </div>
      )}

      {client.assignedLeaderId && (
        <div className="alert alert-info" style={{ marginTop: 12, fontSize: 12 }}>
          Currently assigned to: <strong>{users.find((u) => u.id === client.assignedLeaderId)?.name}</strong>
        </div>
      )}
    </Modal>
  );
};

export default AssignLeaderModal;
