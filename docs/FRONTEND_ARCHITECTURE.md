# Frontend Architecture — UIU Lost & Found Portal

## 1. Architectural Principles

- **Strict Frontend-Backend Separation:** No backend, database, or server-side auth logic lives in this repository. All network calls go through a typed service layer (`src/services/`).
- **Mock-First Readiness:** Feature UI components import services from `src/services/index.ts` and never import directly from `src/services/mock/` or call `fetch`. Switching from mock data to the live API requires changing environment variables only.
- **Role-Based Privacy by Design:** Guests only see non-sensitive **found** items (`PublicFoundItem`). Reporter details, lost-item reports, claims, and handover messages are strictly gated behind authentication and role checks (and must also be enforced server-side by the backend).
- **Maintainable Modularity:** Code is organized by domain feature (`auth`, `guest`, `items`, `claims`, `chat`, `admin`) with shared design primitives under `src/components/`.

---

## 2. Technology Stack & Rationale

| Concern | Technology | Rationale |
|---|---|---|
| Build Tool & UI | Vite + React 19 + TypeScript | Pure SPA cleanly decouples frontend deployment from an independent backend; strict TS guards DTO contracts. |
| Routing | React Router v7 | Nested role-specific layouts, URL-synced filter state, declarative route guards. |
| Styling & Icons | Tailwind CSS v4 + `lucide-react` | Zero-runtime utility CSS with `@theme` design tokens and crisp consistent iconography. |
| Server State | TanStack Query v5 | Unified caching, loading/error/refetch lifecycles, pagination, and polling for handover chat. |
| HTTP Client | Typed `fetch` wrapper | Lightweight, centralized base URL, auth headers/cookies, error normalization, and 401 handling. |
| Client State | React Context | Minimal boilerplate for `AuthContext` and `ToastContext`; server state stays in TanStack Query. |
| Forms & Validation | React Hook Form + Zod | High-performance forms with schema-driven, type-safe validation and file checks. |
| Charts | Recharts | Responsive charts for Admin lost & found statistics reports + CSV/print export. |
| Testing | Vitest + React Testing Library | Fast unit, component, and workflow tests run against the mock service layer. |

---

## 3. Folder Structure

```text
uiu-lost-and-found-frontend/
├── docs/
│   ├── FRONTEND_ARCHITECTURE.md
│   ├── API_CONTRACT.md
│   ├── DATA_MODELS.md
│   ├── COMPONENT_STRUCTURE.md
│   ├── DEVELOPMENT_ROADMAP.md
│   └── BACKEND_INTEGRATION_GUIDE.md
├── src/
│   ├── app/
│   │   ├── App.tsx                  # Root providers & router mount
│   │   ├── router.tsx               # Route tree & role guard wiring (Milestone 4+)
│   │   └── queryClient.ts           # TanStack Query default configuration
│   ├── config/
│   │   └── env.ts                   # Typed VITE_API_MODE & VITE_API_BASE_URL
│   ├── styles/
│   │   └── index.css                # Tailwind v4 + UIU theme tokens
│   ├── test/
│   │   └── setup.ts                 # Vitest DOM matcher setup
│   ├── types/                       # Shared domain models & API DTOs (Milestone 3)
│   ├── services/
│   │   ├── contracts/               # Service interfaces (IItemService, etc.)
│   │   ├── api/                     # Production HTTP client & adapters
│   │   ├── mock/                    # Isolated localStorage mock store & seed data
│   │   └── index.ts                 # Env-driven service registry
│   ├── context/                     # AuthContext, ToastContext
│   ├── components/
│   │   ├── ui/                      # Stateless design system primitives
│   │   ├── feedback/                # Skeletons, Empty/Error states, StatusBadge, ConfirmDialog
│   │   ├── layout/                  # PublicLayout, PortalLayout, AdminLayout
│   │   └── guards/                  # ProtectedRoute, RoleGuard
│   ├── features/
│   │   ├── auth/                    # Login page & mock-only role switcher
│   │   ├── guest/                   # Public landing & non-sensitive found items
│   │   ├── items/                   # Dashboard, browse/search, detail, report lost/found, my posts
│   │   ├── claims/                  # Claim submission, verification review, disputes, handover
│   │   ├── chat/                    # Handover inbox & conversation view
│   │   └── admin/                   # Overview, moderation, categories, disputes, reports
│   ├── hooks/                       # useDebounce, useItemFilters, usePermissions
│   ├── utils/                       # cn(), statusMaps, date formatting, csvExport
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## 4. Routing & Role-Guard Matrix

| Path | Layout | Allowed Roles | Purpose |
|---|---|---|---|
| `/` | `PublicLayout` | All | Guest landing page, quick found-item search, Sign In CTA |
| `/found` | `PublicLayout` | All | General **found** items catalog (non-sensitive fields only) |
| `/found/:id` | `PublicLayout` | All | Public found-item preview with Login-to-Claim CTA |
| `/login` | `PublicLayout` | Guest | UIU account sign-in (plus mock role switcher in mock mode) |
| `/portal` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Authenticated dashboard with quick actions & activity summary |
| `/portal/items` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Full browse & search for both **Lost** and **Found** listings |
| `/portal/items/:id` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Full item detail, gallery, status timeline, contextual actions |
| `/portal/report/lost` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Report a lost item form |
| `/portal/report/found` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Report a found item form (photo + verification prompt) |
| `/portal/my-posts` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Manage own submitted posts & approval/rejection states |
| `/portal/my-claims` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Submitted claims & incoming claims awaiting verification |
| `/portal/claims/:id` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Claim verification detail, review actions, dispute & handover |
| `/portal/messages` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Handover chat inbox (list + active thread) |
| `/portal/messages/:threadId` | `PortalLayout` | `STUDENT_STAFF`, `ADMIN` | Direct link to handover conversation |
| `/admin` | `AdminLayout` | `ADMIN` | Admin overview KPIs & pending queue shortcuts |
| `/admin/moderation` | `AdminLayout` | `ADMIN` | Approve/reject pending lost & found postings |
| `/admin/categories` | `AdminLayout` | `ADMIN` | Create, edit, activate/deactivate, delete categories |
| `/admin/disputes` | `AdminLayout` | `ADMIN` | Side-by-side disputed claim comparison & resolution |
| `/admin/reports` | `AdminLayout` | `ADMIN` | Statistics dashboard with date/category filters & CSV/print export |
| `/unauthorized` | `PublicLayout` | All | Permission denied screen with safe redirect |
| `*` | `PublicLayout` | All | 404 Not Found page |

---

## 5. State Management Strategy

| State Type | Mechanism | Examples |
|---|---|---|
| **Server State** | TanStack Query v5 | Items, public found items, categories, claims, disputes, chat messages, statistics |
| **URL State** | React Router `useSearchParams` | Search query, item type (`ALL`/`LOST`/`FOUND`), category, location, date range, sort, page |
| **Auth Session** | `AuthContext` | Current `User | null`, `isLoading`, `login()`, `logout()`, mock-only `switchMockRole()` |
| **Notifications** | `ToastContext` | Transient success, info, warning, and error toasts |
| **Ephemeral UI State** | Local component state | Modal open/close, drawer toggles, active tab, draft form inputs |

---

## 6. Forms & Validation

All forms use **React Hook Form + Zod** schemas co-located inside their feature folders:
- **Report Lost Item:** Title (3–100 chars), active Category, Description (20–1000 chars), Last Seen Location, non-future Date Lost, optional photo (JPG/PNG/WebP, max 5 MB).
- **Report Found Item:** Title, active Category, non-sensitive Description, Location Found, non-future Date Found, **1–3 required photos** (max 5 MB each), **Verification Prompt / hidden cue** to prevent false claims.
- **Submit Claim:** Verification answer (20–1000 chars), identifying details, optional proof images (up to 3 files).
- **Admin Moderation / Disputes / Categories:** Rejection reason required on post rejection; winning claim or reject-all + resolution notes required on disputes; unique category name/slug.

---

## 7. Design System & Accessibility

### Color Tokens (`src/styles/index.css`)
- **Primary Orange:** `#F37021` (`--color-uiu-orange`), hover `#D95D14`, light `#FFF4EC`
- **Navy / Headings & Sidebar:** `#0F172A` (`--color-uiu-navy`)
- **Body Slate:** `#334155` (`--color-uiu-slate`)
- **Surface Background:** `#F8FAFC` (`--color-surface`)
- **Semantic Statuses:** Pending `#D97706`, Approved `#059669`, In Progress `#2563EB`, Disputed `#E11D48`, Resolved `#475569`

### Accessibility Standards
- Semantic landmarks (`header`, `nav`, `main`, `footer`), visible keyboard focus rings (`:focus-visible`), focus-trapped modals with `Escape` close, explicit `<label>` + `aria-describedby` form errors, `aria-live` toast announcements, WCAG AA contrast.

---

## 8. Responsive Strategy (Mobile-First)

| Breakpoint | Layout Behavior |
|---|---|
| **Mobile (`< 768px`)** | Drawer navigation, 1-column item grids, full-screen filter drawer, single-pane chat switcher (list <-> thread), stacked cards for admin lists |
| **Tablet (`768px–1023px`)** | 2-column listing grid, collapsible sidebar |
| **Desktop (`>= 1024px`)** | Persistent sidebar, 3-column listing grid, split-pane handover chat, full sticky-header data tables |

---

## 9. Standardized UI States

- **Loading:** Layout-matched `LoadingSkeleton` variants (cards, tables, details); inline button spinners that prevent double submits.
- **Empty:** Contextual `EmptyState` with icon, concise explanation, and primary CTA (e.g., *Clear Filters*, *Report an Item*).
- **Success:** Non-blocking toast notifications + inline confirmation panels for multi-step flows (e.g., pending Admin approval).
- **Error:** Normalized `ErrorState` banners with user-friendly messages and `Retry` buttons; inline `fieldErrors` mapped directly from API validation responses.
