# CRM System — Master Engineering Prompt
> Written with 15 years of software development experience.
> Use this prompt with: Cursor, Claude Code, Bolt, v0, Lovable, or any LLM-powered dev tool.

---

## 🧠 SYSTEM OVERVIEW

Build a **full-stack, role-based CRM web application** with **three distinct user roles**:

1. **Super Admin / Master Admin** — Full control over everything
2. **Team Leader** — Manages assigned clients and their team members
3. **Team Member** — Works on assigned client tasks and documents

The system must enforce **role-based access control (RBAC)** at both the UI and API level. No role can access data or actions outside their permission boundary.

---

## 🛠️ TECH STACK

- **Frontend**: React.js + Tailwind CSS + shadcn/ui components
- **Backend**: Node.js + Express.js (REST API)
- **Database**: PostgreSQL (with Prisma ORM)
- **Auth**: JWT tokens with role claims + OTP via email (Nodemailer/SendGrid)
- **File Storage**: AWS S3 or local multer (for documents)
- **Email Service**: Nodemailer with SMTP or SendGrid API
- **Digital Signature OTP**: Gmail SMTP OTP flow (6-digit, 5-minute expiry, verified on client onboarding)

---

## 🗂️ DATABASE SCHEMA (Prisma Models)

```prisma
model User {
  id            String   @id @default(uuid())
  name          String
  email         String   @unique
  password      String   // bcrypt hashed
  role          Role     // SUPER_ADMIN | TEAM_LEADER | TEAM_MEMBER
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  teamLeaderId  String?  // For TEAM_MEMBER: who is their leader
  teamLeader    User?    @relation("TeamStructure", fields: [teamLeaderId], references: [id])
  teamMembers   User[]   @relation("TeamStructure")
  assignedClients ClientAssignment[]
}

enum Role {
  SUPER_ADMIN
  TEAM_LEADER
  TEAM_MEMBER
}

model Client {
  id                String   @id @default(uuid())
  // --- Basic Info ---
  name              String
  companyName       String
  address           String
  email             String   @unique
  contactNo         String
  gmailOtpVerified  Boolean  @default(false)

  // --- Business Profile (filled by Admin, sent to client via email) ---
  padmanava         String?
  grouping          String?
  businessType      String?
  industry          String?
  reviewResponsibility String?
  natureOfBusiness  String?
  remarks           String?

  // --- Document Tracking ---
  bankDocuments     String?  // JSON array of document names/URLs
  ccDocuments       String?
  otherDocuments    String?
  missingDocuments  String?  // JSON array of missing doc labels

  status            ClientStatus @default(ONBOARDING)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  assignments       ClientAssignment[]
}

enum ClientStatus {
  ONBOARDING
  ACTIVE
  INACTIVE
  COMPLETED
}

model ClientAssignment {
  id           String   @id @default(uuid())
  clientId     String
  client       Client   @relation(fields: [clientId], references: [id])
  userId       String   // Team Leader assigned
  user         User     @relation(fields: [userId], references: [id])
  assignedAt   DateTime @default(now())
  memberAccess MemberAccess[]
}

model MemberAccess {
  id               String   @id @default(uuid())
  assignmentId     String
  assignment       ClientAssignment @relation(fields: [assignmentId], references: [id])
  memberId         String
  canView          Boolean  @default(true)
  canEditDocuments Boolean  @default(false)
  canAddMissing    Boolean  @default(true)
}

model AuditLog {
  id        String   @id @default(uuid())
  userId    String
  action    String
  entity    String
  entityId  String
  details   Json?
  createdAt DateTime @default(now())
}
```

---

## 🔐 AUTH & PERMISSIONS

### Login Flow
- Single login page — role detected from JWT, redirected to correct dashboard
- Passwords hashed with bcrypt (salt 12)
- JWT expiry: 8 hours (refresh token: 7 days)

### Gmail OTP for Digital Signature (Client Onboarding)
1. Admin enters client's Gmail during onboarding
2. System sends 6-digit OTP to that Gmail via SMTP
3. Admin enters OTP in onboarding form (client verifies verbally/digitally)
4. `gmailOtpVerified = true` stored on Client record
5. OTP stored in Redis or DB with 5-minute TTL

### Permission Matrix

| Action | Super Admin | Team Leader | Team Member |
|--------|------------|-------------|-------------|
| Create/Edit/Delete Client | ✅ | ❌ | ❌ |
| View All Clients | ✅ | Only Assigned | Only Granted |
| Assign Client to Team Leader | ✅ | ❌ | ❌ |
| Create Team Leader | ✅ | ❌ | ❌ |
| Create Team Member | ✅ | ✅ (own team) | ❌ |
| Send Business Profile Email | ✅ | ❌ | ❌ |
| Grant Member Access to Client | ❌ | ✅ | ❌ |
| Update Missing Documents List | ❌ | ✅ | ✅ (if allowed) |
| View Audit Logs | ✅ | ❌ | ❌ |

---

## 📋 MODULE 1 — SUPER ADMIN DASHBOARD

### Dashboard Home (Cards/Stats)
- Total Clients (with status breakdown: Onboarding / Active / Inactive)
- Total Team Leaders
- Total Team Members
- Recent Activity Feed (last 20 audit log entries)

### Client Management Module

#### Client Onboarding Form (Full Fields)
```
Section 1 — Identity
- Full Name *
- Company Name *
- Address (multi-line) *
- Email ID *
- Contact No *
- Gmail ID (for OTP) *
- [Send OTP] → [Enter OTP] → [Verify] → shows green tick

Section 2 — Business Profile
- Padmanava (text field)
- Grouping (dropdown or text)
- Business Type (dropdown: Proprietorship / Partnership / LLP / Pvt Ltd / Public Ltd)
- Industry (dropdown: IT / Finance / Healthcare / Retail / Manufacturing / Other)
- Review Responsibility (text / assignee name)
- Nature of Business (textarea)
- Remarks / Comments (textarea)

Section 3 — Documents
- Bank Documents (multi-file upload or comma-separated text list)
- CC Documents (multi-file upload)
- Other Documents (multi-file upload)
- Missing Documents (add/remove tags — e.g., "PAN Card", "GST Certificate")

Section 4 — Actions
- [Save as Draft] [Submit & Onboard] [Send Profile Email to Client]
```

#### Client List Table
- Columns: Name, Company, Contact, Email, Status, Assigned To (Team Leader), OTP Verified, Actions
- Filters: Status, Industry, Business Type, Team Leader
- Search by name/company/email
- Inline actions: Edit | View | Assign | Delete | Resend Email

#### Client Detail Page
- All fields displayed in sections
- Edit button (opens modal or inline edit)
- Assignment panel: shows current Team Leader, option to reassign
- Document viewer with missing docs checklist
- Audit trail for this client

### Team Leader Management
- Create Team Leader (Name, Email, Password, Contact)
- List all Team Leaders with their assigned client count
- CRUD: Edit | Deactivate | Delete
- View Team Leader profile → see their team members and all assigned clients

### Admin Controls
- Full audit log viewer (filter by user, action, date)
- System settings (SMTP config, OTP TTL, company name/logo)

---

## 📋 MODULE 2 — TEAM LEADER DASHBOARD

### Dashboard Home
- My Assigned Clients (count + list)
- My Team Members (count)
- Clients with Missing Documents (alert count)
- Recent activity across my team

### My Clients
- Table: all clients assigned to this team leader
- Can VIEW full client details (read-only for business profile fields created by Admin)
- Can MODIFY: Missing Documents list, Remarks (addendum only), Document uploads
- Cannot change: Name, Company, OTP status, Business Type, Industry (Admin-only fields)

### Team Member Management
- Create Team Member (Name, Email, Password, Contact)
- List my team members
- CRUD: Edit | Deactivate
- Grant/Revoke client access per member:
  - Select client → select member → toggle: [Can View] [Can Edit Documents] [Can Manage Missing Docs]

### Client Assignment to Members
- Per client: show which members have access
- Add/remove member access with permission toggles
- Changes are logged in AuditLog

---

## 📋 MODULE 3 — TEAM MEMBER DASHBOARD

### Dashboard Home
- My Assigned Clients (only those where Team Leader granted access)
- Documents pending upload / Missing docs for my clients
- Quick action shortcuts

### Client View (Read-Only, Scoped)
- Only clients where `MemberAccess.canView = true`
- Cannot see clients of other team members or other team leaders
- View all sections of client profile

### Missing Documents Module
- If `canAddMissing = true`: Member can mark documents as received or flag new missing ones
- Missing doc items show as a checklist: ☐ PAN Card ☐ GST Cert ☐ Bank Statement etc.
- Member can add a comment per document item

### Document Upload
- If `canEditDocuments = true`: Upload files to client's document sections
- Files tagged with uploader name + timestamp

---

## 📧 EMAIL SYSTEM

### Email 1 — Client Business Profile Email (Admin triggered)
Subject: `Welcome to [Company Name] — Your Business Profile`

Body (HTML template):
```
Dear [Client Name],

We are pleased to onboard [Company Name] with us.

Here are your profile details for your records:

BUSINESS PROFILE
────────────────
Padmanava        : [value]
Grouping         : [value]
Business Type    : [value]
Industry         : [value]
Review Responsibility: [value]
Nature of Business: [value]
Remarks          : [value]

DOCUMENTS REQUIRED
──────────────────
Bank/CC/Other Documents:
  - [doc list]

Missing Documents (Please submit at earliest):
  - [missing doc list]

If you have any questions, please contact us.

Warm regards,
[Admin Name]
[Company Name]
[Contact No]
```

### Email 2 — OTP Email
Subject: `Your Verification OTP — [Company Name]`
Body: `Your OTP is: 482910 — Valid for 5 minutes. Do not share this with anyone.`

### Email 3 — Team Member Created (by Team Leader)
Welcome email with login credentials.

---

## 🎨 UI/UX REQUIREMENTS

- **Design System**: shadcn/ui components + Tailwind CSS
- **Layout**: Persistent sidebar navigation (role-specific) + top header with user avatar/logout
- **Theme**: Professional deep navy + white + accent teal/orange. Clean, corporate SaaS feel.
- **Sidebar Navigation**:
  - Admin: Dashboard | Clients | Team Leaders | Team Members | Audit Logs | Settings
  - Team Leader: Dashboard | My Clients | My Team | Assign Access
  - Team Member: Dashboard | My Clients | Documents

- **Responsive**: Must work on tablet and desktop (minimum 768px)
- **Toast Notifications**: Success/error for every CRUD operation
- **Loading States**: Skeleton loaders on all tables and forms
- **Confirmation Dialogs**: Before any delete or deactivation action
- **Form Validation**: Client-side (react-hook-form + zod) + server-side

---

## 🔁 API ROUTES STRUCTURE

```
POST   /api/auth/login
POST   /api/auth/otp/send
POST   /api/auth/otp/verify

GET    /api/clients          (admin: all | leader: assigned | member: accessible)
POST   /api/clients          (admin only)
PUT    /api/clients/:id      (admin + partial by leader)
DELETE /api/clients/:id      (admin only)
POST   /api/clients/:id/send-email (admin only)

GET    /api/users            (admin: all | leader: own team)
POST   /api/users            (admin: create leader | leader: create member)
PUT    /api/users/:id
DELETE /api/users/:id

POST   /api/assignments      (admin: assign client to leader)
POST   /api/assignments/:id/member-access (leader: grant member access)

GET    /api/audit-logs       (admin only)
```

All routes protected by:
1. `authenticateJWT` middleware (validates token)
2. `authorizeRole([...roles])` middleware (checks role against allowed list)
3. `scopeFilter` middleware (ensures leaders/members only see their data)

---

## 🚀 FOLDER STRUCTURE

```
/crm-app
  /client                    ← React frontend
    /src
      /components
        /admin               ← Admin-specific components
        /leader              ← Team Leader components
        /member              ← Team Member components
        /shared              ← Tables, Modals, Forms, Sidebar
      /pages
        /auth
        /admin
        /leader
        /member
      /hooks
      /store                 ← Zustand or Redux Toolkit
      /services              ← API call functions (axios)
      /utils

  /server                    ← Node.js + Express backend
    /src
      /controllers
      /middlewares
        authMiddleware.js
        roleMiddleware.js
        scopeMiddleware.js
      /routes
      /services
        emailService.js
        otpService.js
      /prisma
        schema.prisma
      /utils
      app.js
      server.js

  /shared                    ← Shared types/constants (if TypeScript)
  docker-compose.yml
  .env.example
  README.md
```

---

## ✅ DEVELOPMENT CHECKLIST (Build in this order)

1. [ ] Setup project structure (React + Node + Prisma + PostgreSQL)
2. [ ] Create DB schema and run migrations
3. [ ] Build Auth system (login, JWT, role routing)
4. [ ] Build OTP service (send + verify)
5. [ ] Build Admin: Client CRUD + Onboarding Form
6. [ ] Build Admin: Team Leader CRUD
7. [ ] Build Admin: Client Assignment to Team Leaders
8. [ ] Build Email Service (profile email + OTP + welcome)
9. [ ] Build Team Leader Dashboard + My Clients (read + partial edit)
10. [ ] Build Team Leader: Create Team Members + grant access
11. [ ] Build Team Member Dashboard + scoped client view
12. [ ] Build Missing Documents module
13. [ ] Build Audit Log system
14. [ ] Polish UI, add toasts, loaders, mobile responsiveness
15. [ ] Write seed script (create default super admin)

---

## 🔒 SECURITY REQUIREMENTS

- All passwords bcrypt-hashed (never stored plain)
- JWT signed with strong secret (RS256 recommended for production)
- Rate limiting on login and OTP endpoints (max 5 attempts / 15 min)
- SQL injection protection via Prisma parameterized queries
- CORS configured for frontend domain only
- File upload validation (type + size limits)
- Audit every destructive action (delete, deactivate, reassign)

---

## 🌱 SEED DATA (for testing)

Create on first run:
```json
{
  "superAdmin": {
    "name": "Master Admin",
    "email": "admin@yourcompany.com",
    "password": "Admin@1234",
    "role": "SUPER_ADMIN"
  }
}
```

---

*End of prompt. Use this as your single source of truth when building the CRM system.*
