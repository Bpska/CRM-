export type Role = 'SUPER_ADMIN' | 'TEAM_LEADER' | 'TEAM_MEMBER';

export type ClientStatus = 'ONBOARDING' | 'ACTIVE' | 'INACTIVE' | 'COMPLETED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  teamLeaderId?: string;
  contactNo?: string;
}

export interface Client {
  id: string;
  name: string;
  companyName: string;
  address: string;
  email: string;
  contactNo: string;
  gmailId?: string;
  gmailOtpVerified: boolean;
  // Business Profile
  padmanava?: string;
  grouping?: string;
  businessType?: string;
  industry?: string;
  reviewResponsibility?: string;
  natureOfBusiness?: string;
  remarks?: string;
  // Documents
  bankDocuments?: string[];
  ccDocuments?: string[];
  otherDocuments?: string[];
  missingDocuments?: string[];
  status: ClientStatus;
  createdAt: string;
  updatedAt: string;
  assignedLeaderId?: string;

  // New Fields
  netBankingUserId?: string;
  netBankingPassword?: string;
  securityCode?: string;
  website?: string;
  salesTaxFilerType?: string;
  reviewBy?: string;
  reviewUntil?: string;
  payrollUpdatedUntil?: string;
  bankUpdatedUntil?: string;
}

export interface ClientAssignment {
  id: string;
  clientId: string;
  userId: string; // Team Leader
  assignedAt: string;
  memberAccess: MemberAccess[];
}

export interface MemberAccess {
  id: string;
  assignmentId: string;
  memberId: string;
  canView: boolean;
  canEditDocuments: boolean;
  canAddMissing: boolean;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId: string;
  details?: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}
