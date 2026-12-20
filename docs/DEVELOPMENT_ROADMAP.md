# Development Roadmap — UIU Lost & Found Portal (Frontend Only)

Sequential, reviewable milestones designed so each increment can be built, tested, and approved independently.

---

## Progress Tracker

| # | Milestone | Status | Depends On |
|---|---|---|---|
| 1 | Project Scaffolding, Tooling & Documentation Foundation | Complete | — |
| 2 | Design System, Reusable UI Primitives & Responsive Layout Shells | Complete | M1 |
| 3 | Domain Types, Service Contracts, HTTP Client & Isolated Mock Backend | Complete | M1 |
| 4 | Authentication, Role-Based Routing & Guest Public Portal | Complete | M2, M3 |
| 5 | Student/Staff Portal Dashboard, Browse/Search & Item Detail | Complete | M4 |
| 6 | Report Lost Item, Report Found Item & My Posts Management | Complete | M5 |
| 7 | Claim Submission & Anti-False-Claim Verification Workflow | Complete | M5, M6 |
| 8 | Handover Chat & Messaging | Complete | M7 |
| 9 | Admin Dashboard — Moderation, Categories, Disputes & Statistics Reports | Complete | M4–M8 |

---

## Milestone 1: Project Scaffolding, Tooling & Documentation Foundation
- **Objective:** Initialize Vite + React + TypeScript + Tailwind CSS v4 frontend repository with linting, testing, env config, and all 7 docs.
- **Deliverables:** `package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.env.example`, `.gitignore`, `index.html`, `src/{main.tsx,styles/index.css,config/env.ts,app/queryClient.ts,app/App.tsx,app/App.test.tsx,test/setup.ts}`, `README.md`, and `docs/*.md`.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` all pass with zero errors.
- **Acceptance Criteria:** Clean SPA shell renders with UIU tokens and active API mode indicator; all documentation clearly distinguishes proposed backend contracts from confirmed facts.

---

## Milestone 2: Design System, Reusable UI Primitives & Responsive Layout Shells
- **Objective:** Build the shared accessible component library, feedback states, toast context, and role-specific layout shells.
- **Features:** `Button`, `Input`, `Textarea`, `Select`, `Badge`, `Card`, `Modal`, `Drawer`, `Tabs`, `Table`, `Pagination`, `FileDropzone`, `ToastContext`, `LoadingSkeleton`, `EmptyState`, `ErrorState`, `StatusBadge`, `ConfirmDialog`, `ToastContainer`, `PublicLayout`, `PortalLayout`, `AdminLayout`.
- **Testing:** Unit tests for `Modal`, `Pagination`, `StatusBadge`, `ErrorState`, `FileDropzone`, `ToastContext`.
- **Implementation Prompt:**
  > Building on Milestone 1 in `uiu-lost-and-found-frontend`, implement the reusable UI design system and layout shells under `src/components/{ui,feedback,layout}/` and `src/context/ToastContext.tsx`. Validate JPG/PNG/WebP and max 5 MB in `FileDropzone`. Cover all `ItemStatus` and `ClaimStatus` states in `StatusBadge`. Write Vitest + RTL unit tests and verify `typecheck`, `lint`, `test`, and `build` pass.

---

## Milestone 3: Domain Types, Service Contracts, HTTP Client & Isolated Mock Backend
- **Objective:** Implement complete TypeScript domain models, service contracts, production `httpClient` + API adapters, and `localStorage`-backed mock services with realistic UIU campus seed data.
- **Features:** `src/types/*`, `src/services/contracts/*`, `src/services/api/*`, `src/services/mock/*`, `src/services/index.ts` switching via `VITE_API_MODE`.
- **Testing:** Tests for `httpClient` (headers, normalized `ApiError`, 401 handler), mock pagination/filtering, Guest non-sensitive DTO stripping, and claim/item state transitions.
- **Implementation Prompt:**
  > In `uiu-lost-and-found-frontend`, implement domain types (`src/types/`), service interfaces (`src/services/contracts/`), HTTP adapters (`src/services/api/` with `httpClient.ts`), and isolated mock services (`src/services/mock/` backed by `localStorage` `mockDb.ts` with UIU campus seed data and `resetMockDb()`). Wire `src/services/index.ts` to switch cleanly via `VITE_API_MODE`. Add unit tests and verify `typecheck`, `lint`, `test`, and `build`.

---

## Milestone 4: Authentication, Role-Based Routing & Guest Public Portal
- **Objective:** Implement `AuthContext`, Login page, route guards, mock-only role switcher, and the complete Guest non-sensitive experience.
- **Features:** `AuthContext`, `usePermissions()`, `ProtectedRoute`, `RoleGuard`, `LoginPage`, `MockRoleSwitcher` (mock mode only), `HomePage` (`/`), `PublicFoundListPage` (`/found`), `PublicFoundDetailPage` (`/found/:id`), `UnauthorizedPage`, `NotFoundPage`, `src/app/router.tsx`.
- **Testing:** Guest sees non-sensitive found items only; guarded routes redirect appropriately; login preserves return URL.
- **Implementation Prompt:**
  > In `uiu-lost-and-found-frontend`, implement `AuthContext`, `ProtectedRoute`, `RoleGuard`, `LoginPage`, mock-only `MockRoleSwitcher`, Guest public pages (`/`, `/found`, `/found/:id` using non-sensitive DTO only), `UnauthorizedPage`, `NotFoundPage`, and `src/app/router.tsx`. Write RTL tests for role guards and Guest privacy, then verify `typecheck`, `lint`, `test`, and `build`.

---

## Milestone 5: Student/Staff Portal Dashboard, Browse/Search & Item Detail
- **Objective:** Deliver authenticated Portal Dashboard, URL-synced Lost & Found browse/search, and rich Item Detail views.
- **Features:** `PortalDashboardPage` (`/portal`), `ItemsBrowsePage` (`/portal/items`) with debounced search & filters synced to URL params, `ItemDetailPage` (`/portal/items/:id`) with `ItemImageGallery`, `ItemStatusTimeline`, and role-aware actions.
- **Testing:** Filtering, URL sync, Clear Filters empty state, error retry, and detail action visibility.
- **Implementation Prompt:**
  > In `uiu-lost-and-found-frontend`, implement `PortalDashboardPage`, `ItemsBrowsePage` (TanStack Query + URL `useSearchParams` filters with mobile drawer), and `ItemDetailPage` (gallery, timeline, contextual CTAs) under `src/features/items/`. Add RTL tests and verify `typecheck`, `lint`, `test`, and `build`.

---

## Milestone 6: Report Lost Item, Report Found Item & My Posts Management
- **Objective:** Enable Students/Staff to submit Lost and Found reports with validated forms, photo uploads, verification prompts, and manage own submissions.
- **Features:** `ReportLostPage` (`/portal/report/lost`), `ReportFoundPage` (`/portal/report/found` requiring 1–3 photos + verification prompt), `MyPostsPage` (`/portal/my-posts`) with status tabs, rejection reasons, and withdraw confirmation.
- **Testing:** Validation rules, future date rejection, photo requirement on Found items, submission entering `PENDING_APPROVAL`, withdraw dialog.
- **Implementation Prompt:**
  > In `uiu-lost-and-found-frontend`, implement `itemFormSchemas.ts`, `ReportLostPage`, `ReportFoundPage` (requiring 1–3 photos + verification prompt via `uploadService`), and `MyPostsPage` (status tabs, rejection reasons, withdraw confirmation). Write RTL tests and verify `typecheck`, `lint`, `test`, and `build`.

---

## Milestone 7: Claim Submission & Anti-False-Claim Verification Workflow
- **Objective:** Build the full verification-first claim lifecycle from submission through review, dispute escalation, and dual handover confirmation.
- **Features:** `ClaimSubmitModal`, `MyClaimsPage` (`/portal/my-claims`), `ClaimDetailPage` (`/portal/claims/:id`), `ClaimReviewActions`, `DisputeEscalateModal`, `HandoverConfirmCard`.
- **Testing:** Claim validation, duplicate/self-claim prevention, approve/reject/request-info actions, dispute escalation, dual handover confirmation (`RESOLVED`).
- **Implementation Prompt:**
  > In `uiu-lost-and-found-frontend`, implement `src/features/claims/` with `ClaimSubmitModal`, `MyClaimsPage`, `ClaimDetailPage`, `ClaimReviewActions`, `DisputeEscalateModal`, and `HandoverConfirmCard`. Wire into `ItemDetailPage` and router. Write RTL tests and verify `typecheck`, `lint`, `test`, and `build`.

---

## Milestone 8: Handover Chat & Messaging
- **Objective:** Provide responsive finder–claimant handover messaging with unread counts and polling refresh.
- **Features:** `MessagesPage` (`/portal/messages` and `/portal/messages/:threadId`), `ThreadList`, `ChatWindow` (5s polling when active + `markThreadRead`), `MessageComposer`, `ThreadContextHeader`, nav unread badge, chat launch buttons from item/claim pages.
- **Testing:** Thread selection, unread clearing, message sending, empty inbox state.
- **Implementation Prompt:**
  > In `uiu-lost-and-found-frontend`, implement `src/features/chat/` with split-pane desktop / toggleable mobile messaging, 5-second TanStack Query polling, `markThreadRead`, `MessageComposer`, unread badge in `PortalLayout`, and launch buttons on `ItemDetailPage` & `ClaimDetailPage`. Write RTL tests and verify `typecheck`, `lint`, `test`, and `build`.

---

## Milestone 9: Admin Dashboard — Moderation, Categories, Disputes & Statistics Reports
- **Objective:** Complete the Admin console and verify full end-to-end readiness for both `mock` and `live` modes.
- **Features:** `AdminOverviewPage`, `ModerationQueuePage`, `CategoryManagementPage` (CRUD + active toggle + `409` conflict handling), `DisputeResolutionPage` (side-by-side comparison + resolution notes), `StatisticsReportsPage` (Recharts charts, filters, print styling, `csvExport.ts`), live badge counts in `AdminLayout`.
- **Testing:** Moderation approve/reject, Category CRUD, dispute resolution updating item/claim states, statistics rendering, CSV export utility test.
- **Implementation Prompt:**
  > In `uiu-lost-and-found-frontend`, implement `src/features/admin/` (`AdminOverviewPage`, `ModerationQueuePage`, `CategoryManagementPage`, `DisputeResolutionPage`, `StatisticsReportsPage`) and `src/utils/csvExport.ts`. Wire live queue badge counts in `AdminLayout`. Write RTL tests and run full `typecheck`, `lint`, `test`, and `build`.
