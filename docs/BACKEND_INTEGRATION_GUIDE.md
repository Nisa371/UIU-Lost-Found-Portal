# Backend Integration Guide — UIU Lost & Found Portal

This guide explains how the frontend connects to the independently developed backend once endpoints described in [API_CONTRACT.md](API_CONTRACT.md) are ready.

---

## 1. Service Layer Architecture

UI components never invoke `fetch` directly and never import mock implementations. All data access flows through a single registry:

```text
UI Components / Feature Hooks
        │
        ▼
src/services/index.ts        <-- Switches on VITE_API_MODE ("mock" | "live")
   ├── src/services/contracts/   (TypeScript interfaces)
   ├── src/services/api/         (Production HTTP adapters using httpClient.ts)
   └── src/services/mock/        (Isolated localStorage mock store & seed data)
```

---

## 2. Switching from Mock Mode to Live Backend

1. Copy `.env.example` to `.env` (or configure your deployment environment):
   ```env
   VITE_API_MODE=live
   VITE_API_BASE_URL=https://your-backend-host/api/v1
   ```
2. Restart the Vite dev server (`npm run dev`) or rebuild (`npm run build`).
3. Verify the API mode badge switches from `mock` to `live` and the dev-only `MockRoleSwitcher` is hidden.

---

## 3. Authentication & CORS Checklist

### If Backend Uses JWT Bearer Tokens (Proposed Option A)
- `httpClient.ts` attaches `Authorization: Bearer <accessToken>` on authenticated requests.
- On `401 Unauthorized`, configure the refresh flow (`POST /auth/refresh`) or clear session and redirect to `/login`.

### If Backend Uses HttpOnly Session Cookies (Option B)
- Configure `credentials: 'include'` inside `httpClient.ts`.
- Backend must respond with:
  - `Access-Control-Allow-Credentials: true`
  - Explicit `Access-Control-Allow-Origin: <frontend-origin>` (never `*`)
  - Appropriate `Set-Cookie` flags (`HttpOnly`, `SameSite`, `Secure` in HTTPS environments).

---

## 4. Adapting Backend Differences Without Touching UI Components

If the approved backend differs from the proposed contract in [API_CONTRACT.md](API_CONTRACT.md), **isolate every change inside `src/services/api/`**:

- **Different endpoint path or HTTP method:** Update the corresponding `*ApiService.ts` file only.
- **Different JSON field names (e.g., `snake_case` vs `camelCase`):** Add small mapper functions (`mapItemFromApi`, `mapClaimToApi`) inside `src/services/api/`.
- **Different pagination envelope:** Normalize inside `httpClient.ts` or service adapters to match `PaginatedResponse<T>`.
- **Different error body shape:** Normalize inside `httpClient.ts` to populate `ApiErrorPayload` (`code`, `message`, `fieldErrors`).
- **Multipart upload on item/claim creation (Option B):** Update `uploadApiService.ts` and `itemApiService.ts` / `claimApiService.ts` so UI forms remain unchanged.
- **Real-time chat (WebSocket/SSE):** Replace or supplement polling inside `chatApiService.ts` and `useChatMessages` without redesigning `ChatWindow` or `ThreadList`.

---

## 5. Backend Integration Verification Checklist

Run through each flow once connected to staging/local backend:

- [ ] **Guest Public Access:** `GET /public/found-items` returns non-sensitive fields only (no reporter email/ID/verification prompt, no lost items).
- [ ] **Auth Lifecycle:** Login, page refresh session hydration (`GET /auth/me`), invalid credentials error display, logout, and expired session (`401`) handling.
- [ ] **RBAC Enforcement:** Direct requests by Guest to `/items` or by Student/Staff to `/admin/*` return `401`/`403`.
- [ ] **Reporting & Uploads:** Create Lost item, create Found item with photo upload & verification prompt, confirm oversized/invalid files show clear errors.
- [ ] **Admin Moderation:** Pending items appear in queue; approving makes them visible in listings; rejecting surfaces the rejection reason in `My Posts`.
- [ ] **Claim Verification & Dispute:** Submit claim with proof, reporter reviews (`APPROVE` / `REJECT` / `REQUEST_INFO`), escalate dispute, Admin resolves dispute, dual handover confirmation transitions item to `RESOLVED`.
- [ ] **Handover Chat:** Threads list with accurate unread counts, sending messages persists, marking read clears badges.
- [ ] **Admin Categories & Reports:** Category CRUD + `409` delete protection; statistics dashboard matches backend aggregations across date/category filters.
- [ ] **Production Build:** `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` pass cleanly with `VITE_API_MODE=live`.
