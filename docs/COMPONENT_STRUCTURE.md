# Component Structure — UIU Lost & Found Portal

This document outlines the planned component hierarchy and reuse guidelines across Milestones 2–9.

---

## 1. Layering & Reuse Rules

1. **`components/ui/`** — Pure, domain-agnostic, accessible UI primitives. Never import services or domain types here.
2. **`components/feedback/`** — Reusable async/status UI (`LoadingSkeleton`, `EmptyState`, `ErrorState`, `StatusBadge`, `ConfirmDialog`, `ToastContainer`).
3. **`components/layout/`** — Role-specific shell layouts with responsive navigation and badge slots.
4. **`components/guards/`** — Route-level authentication and role protection wrappers.
5. **`features/<domain>/`** — Domain pages, feature-only components, Zod schemas, and TanStack Query hooks.

---

## 2. Layouts & Guards

| Component | Path | Responsibility |
|---|---|---|
| `PublicLayout` | `src/components/layout/PublicLayout.tsx` | Guest top navigation (`Home`, `Browse Found Items`, `Sign In`), minimal footer, privacy notice |
| `PortalLayout` | `src/components/layout/PortalLayout.tsx` | Student/Staff sidebar + mobile drawer + top bar (`Dashboard`, `Browse`, `Report Lost`, `Report Found`, `My Posts`, `My Claims`, `Messages` badge, conditional `Admin Console` link) |
| `AdminLayout` | `src/components/layout/AdminLayout.tsx` | Admin sidebar (`Overview`, `Post Moderation` badge, `Categories`, `Disputed Claims` badge, `Statistics & Reports`, `Back to Portal`) |
| `ProtectedRoute` | `src/components/guards/ProtectedRoute.tsx` | Redirects unauthenticated users to `/login` preserving intended return URL |
| `RoleGuard` | `src/components/guards/RoleGuard.tsx` | Allows specified `UserRole[]`; redirects others to `/unauthorized` |

---

## 3. UI Primitives (`src/components/ui/`)

| Component | Key Responsibility |
|---|---|
| `Button` | Variants (`primary`, `secondary`, `outline`, `ghost`, `danger`), sizes, loading spinner, disabled state |
| `Input` | Accessible labeled text/email/password/date input with error message wiring |
| `Textarea` | Multi-line input with character counter & validation error state |
| `Select` | Accessible dropdown selector with placeholder and error support |
| `Badge` | Compact semantic pill label |
| `Card` | Clean surface container with optional header/body/footer slots |
| `Modal` | Focus-trapped dialog with backdrop & Escape close |
| `Drawer` | Slide-over sheet for mobile navigation and filter panels |
| `Tabs` | Accessible tabbed navigation with optional item counts |
| `Table` | Responsive sticky-header table wrapper for Admin views |
| `Pagination` | Page controls with item range summary and disabled edge states |
| `FileDropzone` | Drag-and-drop image selector validating JPG/PNG/WebP, max 5 MB, live previews & removal |

---

## 4. Feedback & State Components (`src/components/feedback/`)

| Component | Key Responsibility |
|---|---|
| `LoadingSkeleton` | Layout-matched shimmer placeholders (`card`, `table`, `detail`) |
| `EmptyState` | Icon, heading, description, and optional primary action CTA |
| `ErrorState` | Human-readable error alert with optional `Retry` button |
| `StatusBadge` | Consistent label, color, and icon mapping for every `ItemStatus` and `ClaimStatus` |
| `ConfirmDialog` | Destructive/important action confirmation built on `Modal` |
| `ToastContainer` | Top-right `aria-live` notification stack driven by `ToastContext` |

---

## 5. Domain Feature Modules (`src/features/`)

| Feature | Planned Pages & Key Components |
|---|---|
| `auth` | `LoginPage`, `MockRoleSwitcher` (mock mode only) |
| `guest` | `HomePage`, `PublicFoundListPage`, `PublicFoundDetailPage` (non-sensitive only) |
| `items` | `PortalDashboardPage`, `ItemsBrowsePage`, `ItemDetailPage`, `ReportLostPage`, `ReportFoundPage`, `MyPostsPage`, `ItemCard`, `ItemFiltersBar`, `ItemImageGallery`, `ItemStatusTimeline`, `ItemFormFields`, `itemFormSchemas` |
| `claims` | `MyClaimsPage`, `ClaimDetailPage`, `ClaimSubmitModal`, `ClaimVerificationCard`, `ClaimReviewActions`, `DisputeEscalateModal`, `HandoverConfirmCard`, `claimSchemas` |
| `chat` | `MessagesPage`, `ThreadList`, `ChatWindow`, `MessageBubble`, `MessageComposer`, `ThreadContextHeader` |
| `admin` | `AdminOverviewPage`, `ModerationQueuePage`, `CategoryManagementPage`, `DisputeResolutionPage`, `StatisticsReportsPage`, `ModerationCard`, `RejectPostModal`, `CategoryFormModal`, `DisputeComparisonModal`, `ReportKpiGrid`, `ReportCharts` |
