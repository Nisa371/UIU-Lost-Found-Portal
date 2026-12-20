# Data Models & State Transitions — UIU Lost & Found Portal

These TypeScript models represent the **proposed shared domain contract** between the frontend and the independent backend. They will be implemented in `src/types/` during **Milestone 3**.

---

## 1. Core Enums & Union Types

```ts
export type UserRole = 'GUEST' | 'STUDENT_STAFF' | 'ADMIN';
export type ItemType = 'LOST' | 'FOUND';

export type ItemStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'CLAIM_IN_PROGRESS'
  | 'DISPUTED'
  | 'HANDOVER_PENDING'
  | 'RESOLVED'
  | 'ARCHIVED';

export type ClaimStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'INFO_REQUESTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'DISPUTED'
  | 'COMPLETED'
  | 'WITHDRAWN';
```

---

## 2. Domain Entities

### User
```ts
export interface User {
  id: string;
  universityId: string;        // UIU Student or Employee ID
  fullName: string;
  email: string;
  department?: string;
  role: Exclude<UserRole, 'GUEST'>;
  avatarUrl?: string;
}
```

### Category
```ts
export interface Category {
  id: string;
  name: string;                // Electronics, Documents, Accessories, etc.
  slug: string;
  description?: string;
  isActive: boolean;
  itemCount?: number;
  createdAt: string;           // ISO timestamp
  updatedAt: string;           // ISO timestamp
}
```

### ItemImage
```ts
export interface ItemImage {
  id: string;
  url: string;
  thumbnailUrl?: string;
  altText?: string;
}
```

### PublicFoundItem (Guest Non-Sensitive Boundary)
> **Privacy Rule:** Guests may ONLY receive this restricted projection. Fields such as `reporter`, `verificationPrompt`, exact room/personal identifying notes, `claimsCount`, and all `LOST` items must **never** be exposed to Guests.

```ts
export interface PublicFoundItem {
  id: string;
  title: string;
  category: Pick<Category, 'id' | 'name'>;
  generalLocation: string;     // e.g., "UIU Main Campus - Library Floor 2"
  dateFound: string;           // ISO date (YYYY-MM-DD)
  summary: string;             // Non-sensitive public summary
  thumbnailUrl?: string;
  status: 'APPROVED' | 'CLAIM_IN_PROGRESS';
}
```

### Item (Authenticated View)
```ts
export interface Item {
  id: string;
  type: ItemType;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  location: string;
  dateOccurred: string;        // dateLost or dateFound (ISO date)
  images: ItemImage[];
  verificationPrompt?: string; // Shown to claimants; private answer never exposed
  status: ItemStatus;
  rejectionReason?: string;
  reporter: Pick<User, 'id' | 'fullName' | 'department'>;
  claimsCount: number;
  createdAt: string;
  updatedAt: string;
}
```

### Claim
```ts
export interface Claim {
  id: string;
  itemId: string;
  itemTitle: string;
  itemType: ItemType;
  claimant: Pick<User, 'id' | 'fullName' | 'universityId' | 'department'>;
  verificationAnswer: string;
  identifyingDetails: string;
  proofImages: ItemImage[];
  status: ClaimStatus;
  reviewerNotes?: string;
  handoverConfirmedByClaimant: boolean;
  handoverConfirmedByReporter: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### ClaimDispute
```ts
export interface ClaimDispute {
  id: string;
  itemId: string;
  itemTitle: string;
  raisedBy: Pick<User, 'id' | 'fullName'>;
  reason: string;
  competingClaims: Claim[];
  status: 'OPEN' | 'RESOLVED';
  resolution?: 'AWARD_CLAIM' | 'REJECT_ALL';
  winningClaimId?: string;
  adminNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}
```

### ChatThread & ChatMessage
```ts
export interface ChatThread {
  id: string;
  itemId: string;
  itemTitle: string;
  claimId?: string;
  claimStatus?: ClaimStatus;
  otherParticipant: Pick<User, 'id' | 'fullName' | 'department'>;
  lastMessagePreview?: string;
  lastMessageAt?: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt: string;
  readAt?: string;
}
```

### StatisticsReport
```ts
export interface StatisticsReport {
  dateRange: { from: string; to: string };
  summary: {
    totalReported: number;
    totalLost: number;
    totalFound: number;
    pendingApproval: number;
    resolvedCount: number;
    recoveryRatePercent: number;
    openDisputes: number;
    avgResolutionDays: number;
  };
  byCategory: Array<{
    categoryName: string;
    lost: number;
    found: number;
    resolved: number;
  }>;
  monthlyTrend: Array<{
    month: string;
    lost: number;
    found: number;
    resolved: number;
  }>;
  byStatus: Array<{
    status: ItemStatus;
    count: number;
  }>;
}
```

---

## 3. API Envelope Types

```ts
export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
  traceId?: string;
}
```

---

## 4. Anti-False-Claim Verification Workflow

1. **Report Found Item:** Finder uploads photo(s), writes a safe public description, and adds a **verification prompt** (e.g., *"Describe the sticker or wallpaper"*).
2. **Admin Verification:** Admin moderates every submission (`PENDING_APPROVAL` -> `APPROVED` or `REJECTED` with reason).
3. **Claim Submission:** Student/Staff claimant answers the verification prompt, provides private identifying details, and optionally attaches proof images.
4. **Verification Review:** Finder/reporter (or Admin) chooses **Approve**, **Request More Info**, or **Reject** (with note).
5. **Dispute Escalation:** Rejected or competing claims can be escalated to `DISPUTED`, locking standard approval until an Admin issues a binding resolution (`AWARD_CLAIM` or `REJECT_ALL`).
6. **Handover & Dual Confirmation:** Finder and claimant arrange pickup via **Handover Chat**; once both confirm handover, the claim becomes `COMPLETED` and the item becomes `RESOLVED`.

---

## 5. Item Status State Machine

```text
[Submitted] -> PENDING_APPROVAL
  ├── (Admin Rejects) ──> REJECTED (reporter may inspect reason / revise)
  └── (Admin Approves) ─> APPROVED
        └── (Claim Submitted) ──> CLAIM_IN_PROGRESS
              ├── (All Claims Rejected / Withdrawn) ──> APPROVED
              ├── (Dispute Raised / Competing Claims) ──> DISPUTED
              │     ├── (Admin Awards Claim) ──> HANDOVER_PENDING
              │     └── (Admin Rejects All) ───> APPROVED
              └── (Claim Approved) ──> HANDOVER_PENDING
                    └── (Dual Handover Confirmed) ──> RESOLVED ──> ARCHIVED
```
