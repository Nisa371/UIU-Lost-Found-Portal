# UIU Lost & Found Portal — Frontend

A backend-agnostic Single Page Application (SPA) for the **United International University (UIU) Lost & Found Portal**. Built with **React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query, React Router, and React Hook Form + Zod**.

> **Scope:** This repository contains **frontend code only**. An independent backend team is responsible for the API server, database, authentication service, file storage, and server-side business logic. Until the live backend is ready, the frontend runs against an isolated `localStorage`-backed mock service layer.

---

## Stakeholder Roles

| Role | Capabilities |
|---|---|
| **Admin** | Verify & approve/reject lost & found postings; manage item categories (electronics, documents, accessories, etc.); resolve disputed claims; generate lost & found statistics reports. |
| **Students / Staff** | Report lost items (description, last location, date); report found items (photo, description, location found, verification prompt); browse/search lost & found listings; claim items through a verification workflow; chat with finder/reporter to arrange handover. |
| **Guests** | Browse general **found** item listings with **non-sensitive information only** (no reporter details, no lost-item listings, no claiming or messaging). |

---

## Technology Stack

- **Build & Runtime:** Vite + React 19 + TypeScript (strict mode)
- **Package Manager:** npm
- **Routing:** React Router v7
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/vite`) + `lucide-react`
- **Server State & Caching:** TanStack Query v5
- **Forms & Validation:** React Hook Form + Zod
- **Charts & Reporting:** Recharts
- **Testing & Quality:** Vitest + React Testing Library + ESLint

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Create local environment file from example
cp .env.example .env

# 3. Start development server
npm run dev
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_MODE` | `mock` | `mock` uses isolated mock services in `src/services/mock/`. Set to `live` to call the real backend API. |
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | Base URL for backend API requests when `VITE_API_MODE=live`. |

---

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server with hot reload |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run test` | Run unit & component tests once with Vitest |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run build` | Typecheck and produce production bundle in `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Mock Mode & Planned Role Testing

In **Milestone 4**, a dev-only `MockRoleSwitcher` bar (rendered only when `VITE_API_MODE=mock`) will allow switching between **Guest**, **Student/Staff**, and **Admin** roles and resetting demo data stored in `localStorage`.

---

## Documentation Suite

| Document | Description |
|---|---|
| [Frontend Architecture](docs/FRONTEND_ARCHITECTURE.md) | Folder structure, routing & role guards, state strategy, design system, responsiveness, UI states |
| [API Contract (Proposed)](docs/API_CONTRACT.md) | Proposed REST API endpoints, payloads, errors, pagination, uploads, and open decisions for backend review |
| [Data Models](docs/DATA_MODELS.md) | TypeScript interfaces, enums, Guest non-sensitive DTO boundary, and item/claim state machines |
| [Component Structure](docs/COMPONENT_STRUCTURE.md) | Inventory of layouts, guards, UI primitives, feedback components, and feature modules |
| [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md) | 9 sequential milestones, dependencies, acceptance criteria, progress tracker, and implementation prompts |
| [Backend Integration Guide](docs/BACKEND_INTEGRATION_GUIDE.md) | How to switch from `mock` to `live`, configure CORS/auth, adapt response mappers, and verify integration |
