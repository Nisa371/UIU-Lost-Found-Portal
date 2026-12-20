# Proposed API Contract — UIU Lost & Found Portal

> **IMPORTANT — PROPOSED CONTRACT, PENDING BACKEND APPROVAL**
>
> Every endpoint, HTTP method, payload, status code, and auth assumption in this document is a **proposed frontend contract** created so both teams can align early. None of these endpoints should be treated as an existing or confirmed backend implementation until reviewed and signed off by the backend team.

**Proposed Base URL:** `{VITE_API_BASE_URL}` (example default: `http://localhost:8000/api/v1`)
**Content Type:** `application/json` (except image uploads using `multipart/form-data`)

---

## 1. Authentication & Authorization Expectations

### Proposed Auth Mechanism (Decision Needed)
The frontend `httpClient` is designed to support either approach once the backend team decides:
- **Option A (Default Proposal):** JWT Bearer token (`Authorization: Bearer <accessToken>`) + refresh endpoint.
- **Option B:** HttpOnly `SameSite` session cookie (`credentials: 'include'`).

### Server-Side Security Boundaries
1. **Guest isolation:** `GET /public/found-items` and `GET /public/found-items/:id` **must** return strictly non-sensitive fields from the backend (never send reporter emails, phone numbers, university IDs, verification prompts/answers, or lost-item records).
2. **Ownership checks:** Only the item reporter or Admin may view/review claims on an item or withdraw it.
3. **Participant checks:** Only thread participants (and Admins when handling disputes if policy allows) may read/post chat messages.
4. **Role checks:** `/admin/*` endpoints must strictly verify `role === 'ADMIN'` and return `403 Forbidden` otherwise.

---

## 2. Standard Conventions

### Pagination & Filtering Query Parameters
```http
GET /api/v1/items?page=1&limit=12&search=laptop&type=FOUND&categoryId=cat_1&location=Library&status=APPROVED&dateFrom=2026-01-01&dateTo=2026-12-31&sortBy=createdAt&sortOrder=desc
```

### Paginated Response Envelope
```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 12,
    "totalItems": 48,
    "totalPages": 4
  }
}
```

### Standardized Error Response Envelope
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the highlighted fields.",
    "fieldErrors": {
      "location": "Location is required."
    },
    "traceId": "req_9f2a1c"
  }
}
```

Common proposed HTTP statuses: `400` / `422` validation error, `401` unauthenticated, `403` forbidden, `404` not found, `409` conflict (e.g., deleting category in use or duplicate active claim), `413` file too large, `415` unsupported media type, `500` unexpected server error.

---

## 3. Proposed Endpoints

### 3.1 Auth

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `POST` | `/auth/login` | Public | Authenticate UIU user (`email` or `universityId`, `password`) |
| `POST` | `/auth/logout` | Authenticated | Invalidate current session / refresh token |
| `GET` | `/auth/me` | Authenticated | Return current authenticated user profile & role |
| `POST` | `/auth/refresh` | Authenticated | Refresh access token *(if Option A JWT is used)* |

**Example `POST /auth/login` Request:**
```json
{
  "identifier": "student@uiu.ac.bd",
  "password": "********"
}
```

**Example `POST /auth/login` Response (`200 OK`):**
```json
{
  "user": {
    "id": "usr_101",
    "universityId": "011221001",
    "fullName": "Nisa Rahman",
    "email": "student@uiu.ac.bd",
    "department": "CSE",
    "role": "STUDENT_STAFF"
  },
  "accessToken": "<jwt-token-if-option-a>"
}
```

---

### 3.2 Guest Public Listings (Non-Sensitive Only)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/public/found-items` | Public | Paginated approved **found** items (non-sensitive DTO) |
| `GET` | `/public/found-items/:id` | Public | Single public found item preview |
| `GET` | `/public/categories` | Public | Active categories for guest filtering |

**Example `GET /public/found-items` Item:**
```json
{
  "id": "itm_204",
  "title": "Black Wireless Earbuds Case",
  "category": { "id": "cat_elec", "name": "Electronics" },
  "generalLocation": "UIU Main Campus - Library Floor 2",
  "dateFound": "2026-12-10",
  "summary": "Found near the quiet study desks during the afternoon.",
  "thumbnailUrl": "https://cdn.example.edu/items/itm_204_thumb.jpg",
  "status": "APPROVED"
}
```

---

### 3.3 Lost & Found Items (Authenticated)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/items` | Student/Staff, Admin | Searchable, filterable, paginated lost & found listings |
| `GET` | `/items/mine` | Student/Staff, Admin | Current user's submitted items across all statuses |
| `GET` | `/items/:id` | Student/Staff, Admin | Full item detail + user relation (`isOwner`, `hasActiveClaim`) |
| `POST` | `/items` | Student/Staff, Admin | Create lost or found item report (starts in `PENDING_APPROVAL`) |
| `PATCH` | `/items/:id` | Owner or Admin | Update item details |
| `POST` | `/items/:id/resolve` | Owner or Admin | Mark an approved `LOST` item as recovered/resolved |
| `DELETE` | `/items/:id` | Owner or Admin | Cancel/withdraw own posting |

**Example `POST /items` Request (Found Item):**
```json
{
  "type": "FOUND",
  "title": "Silver Scientific Calculator",
  "categoryId": "cat_elec",
  "description": "Casio calculator left on a desk after the afternoon lecture.",
  "location": "Main Building - Room 523",
  "dateOccurred": "2026-12-12",
  "imageIds": ["img_881"],
  "verificationPrompt": "What is written on the sticker on the back cover?"
}
```

---

### 3.4 Image Uploads

**Proposed Constraints:** `image/jpeg`, `image/png`, `image/webp`; max **5 MB** per image; max **3 images** per item or claim proof.

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `POST` | `/uploads/images` | Student/Staff, Admin | `multipart/form-data` (`file`, `context: 'item' \| 'claim_proof'`) |
| `DELETE` | `/uploads/images/:id` | Uploader or Admin | Remove unattached uploaded image |

**Example `POST /uploads/images` Response (`201 Created`):**
```json
{
  "id": "img_881",
  "url": "https://cdn.example.edu/items/img_881.jpg",
  "thumbnailUrl": "https://cdn.example.edu/items/img_881_thumb.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 412390
}
```

*Alternative Upload Pattern (Option B):* If the backend prefers receiving `multipart/form-data` directly on `POST /items` and `POST /items/:itemId/claims`, that can be adapted solely inside `src/services/api/` without changing UI forms.

---

### 3.5 Categories

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/categories` | Authenticated | Active categories (`?includeInactive=true` for Admin) |
| `POST` | `/admin/categories` | Admin | Create category (`name`, `slug?`, `description?`, `isActive`) |
| `PATCH` | `/admin/categories/:id` | Admin | Update category or toggle active status |
| `DELETE` | `/admin/categories/:id` | Admin | Delete unused category (returns `409` if referenced by items) |

---

### 3.6 Claims & Verification Workflow

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `POST` | `/items/:itemId/claims` | Student/Staff | Submit claim with verification answer & optional proof image IDs *(proposed: if 2+ active competing claims exist on the same `FOUND` item, auto-transition the item and active competing claims to `DISPUTED` and open/update an `OPEN` `ClaimDispute` for Admin resolution)* |
| `GET` | `/claims/mine` | Student/Staff, Admin | List claims (`?role=claimant \| reporter`) |
| `GET` | `/items/:itemId/claims` | Item Reporter or Admin | View all claims submitted for an item |
| `GET` | `/claims/:claimId` | Claimant, Reporter, Admin | Detailed claim view + proofs + review history |
| `PATCH` | `/claims/:claimId/review` | Item Reporter or Admin | `{ action: 'APPROVE' \| 'REJECT' \| 'REQUEST_INFO', note }` |
| `POST` | `/claims/:claimId/dispute` | Claimant or Reporter | Escalate contested/rejected claim to Admin (`{ reason }`) |
| `POST` | `/claims/:claimId/confirm-handover` | Claimant or Reporter | Confirm physical handover completed |

**Example `POST /items/:itemId/claims` Request:**
```json
{
  "verificationAnswer": "It has a blue robotics club sticker with initials N.R.",
  "identifyingDetails": "Slight scratch near the top-left corner and cover slides stiffly.",
  "proofImageIds": ["img_902"]
}
```

**Example `PATCH /claims/:claimId/review` Request:**
```json
{
  "action": "APPROVE",
  "note": "Details match the sticker exactly. Please message me to arrange campus pickup."
}
```

---

### 3.7 Handover Messaging / Chat

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/chat/threads` | Student/Staff, Admin | List user's active handover threads with unread counts |
| `POST` | `/chat/threads` | Student/Staff | Get or create thread for an item/claim (`{ itemId, claimId? }`) |
| `GET` | `/chat/threads/:threadId/messages` | Participants | Paginated message history |
| `POST` | `/chat/threads/:threadId/messages` | Participants | Send message (`{ body }`) |
| `PATCH` | `/chat/threads/:threadId/read` | Participants | Mark messages in thread as read |

*Real-time Transport Note:* MVP frontend polls `GET /chat/threads/:threadId/messages` every 5 seconds while a thread is active via TanStack Query. WebSocket or Server-Sent Events (SSE) can later be plugged into `chatApiService` without changing chat UI components.

---

### 3.8 Admin Moderation, Disputes & Statistics

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/admin/items/pending` | Admin | Paginated queue of items in `PENDING_APPROVAL` |
| `PATCH` | `/admin/items/:id/moderate` | Admin | `{ decision: 'APPROVE' \| 'REJECT', reason? }` |
| `GET` | `/admin/disputes` | Admin | List open and resolved disputed claims |
| `GET` | `/admin/disputes/:disputeId` | Admin | Full dispute dossier (item + competing claims + proofs) |
| `PATCH` | `/admin/disputes/:disputeId/resolve` | Admin | `{ resolution: 'AWARD_CLAIM' \| 'REJECT_ALL', winningClaimId?, adminNotes }` |
| `GET` | `/admin/reports/statistics` | Admin | Aggregated KPIs, monthly trends, category & status breakdown (`?dateFrom=&dateTo=&categoryId=`) |
| `GET` | `/admin/reports/export` | Admin | Optional server CSV export *(frontend also supports client-side CSV/print)* |

**Example `GET /admin/reports/statistics` Response:**
```json
{
  "dateRange": { "from": "2026-01-01", "to": "2026-12-31" },
  "summary": {
    "totalReported": 142,
    "totalLost": 64,
    "totalFound": 78,
    "pendingApproval": 9,
    "resolvedCount": 95,
    "recoveryRatePercent": 66.9,
    "openDisputes": 3,
    "avgResolutionDays": 4.2
  },
  "byCategory": [
    { "categoryName": "Electronics", "lost": 28, "found": 31, "resolved": 39 }
  ],
  "monthlyTrend": [
    { "month": "2026-11", "lost": 12, "found": 15, "resolved": 19 }
  ],
  "byStatus": [
    { "status": "RESOLVED", "count": 95 }
  ]
}
```

---

## 4. Open Decisions Checklist for Backend Team Sign-Off

- [ ] **Auth Strategy:** Confirm Option A (JWT Bearer + refresh) vs Option B (HttpOnly cookie session).
- [ ] **Login Identifier:** Email (`@uiu.ac.bd`), University ID, or either?
- [ ] **Image Upload Pattern:** Dedicated `POST /uploads/images` (Option A) vs multipart on item/claim creation (Option B)?
- [ ] **Upload Limits & Storage:** Confirm allowed MIME types, max file size (proposed 5 MB), and image CDN URL expiry policy (especially for private claim proofs).
- [ ] **Guest Endpoint Filtering:** Confirm exact non-sensitive fields allowed on `/public/found-items`.
- [ ] **Moderation Policy:** Should **both** Lost and Found posts require Admin approval, or only Found posts? (Proposed default: both require approval.)
- [ ] **Dispute Auto-Trigger:** Confirm proposed default: when 2+ competing active claims exist on the same `FOUND` item, automatically transition the item and active competing claims to `DISPUTED` and open/update an `OPEN` dispute for Admin resolution (while manual escalation via `POST /claims/:claimId/dispute` remains supported for rejected/contested single claims).
- [ ] **Handover Confirmation:** Confirm dual confirmation (both claimant & reporter) to move an item to `RESOLVED`.
- [ ] **Messaging Transport:** Confirm REST polling for MVP vs WebSocket/SSE availability.
- [ ] **CORS & Base URL:** Confirm allowed frontend dev/prod origins and exact API version prefix.
