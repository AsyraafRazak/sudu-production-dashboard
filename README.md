# SuDu AI — Production Order Dashboard

A full-stack **Production Order Management Dashboard** built for the **SuDu AI Full Stack Engineer** pre-interview technical assessment. Designed for smart manufacturing operations, it pairs a responsive, accessible **Vue 3 + Pinia + Tailwind CSS** interface with a layered **Node.js + Express + SQLite** REST API, **JWT authentication** (with 1-click demo login), and an explainable **AI-Driven Priority Scoring Engine**.

---

## Live Demo

- **Frontend (Vercel)**: https://sudu-production-dashboard-silk.vercel.app
- **Backend API Health Check (Render)**: https://sudu-production-dashboard-14qh.onrender.com/api/health
- **Demo Access**: Click **1-Click Demo Login (Operations Manager)** on the login screen (or sign in with `ops@sudu.ai` / `SuDuDemo2026!`).

> **Note:** The backend runs on Render's free tier, so the first request after 15 minutes of inactivity may take ~30–50 seconds to cold-start.

---

## Key Features

- **Production Order Management**: View, search, filter, sort, create, and update manufacturing production orders (`Pending`, `In Progress`, `Completed`) with server-side pagination and live KPI summary cards.
- **AI-Driven Priority Score (0–100)**: Automatically ranks active orders into `Critical`, `High`, `Medium`, `Low`, and `Done` tiers based on due-date urgency, batch volume load, and execution risk — complete with an interactive, explainable breakdown popover.
- **Fast Operator Workflows**: One-click **Advance Status** action (`Pending → In Progress → Completed`) plus a direct status selector for reopening or overriding transitions.
- **JWT Authentication + 1-Click Demo Login**: All `/api/orders` endpoints are JWT-protected, with pre-filled credentials and a **1-Click Demo Login** button so reviewers can test immediately.
- **Accessible & Responsive UI**: Semantic HTML tables on desktop, card layouts on mobile, keyboard-navigable modals (`Escape` to close), `aria-label` / `aria-pressed` / `aria-expanded` attributes, and `aria-live` status announcements.
- **Zero-Config Database & Seeding**: Automatically initializes the SQLite schema, creates performance indexes, and seeds 25 realistic manufacturing orders on first startup.

---

## Quick Start

### Prerequisites
- **Node.js** `v18+` (tested on `v24.22.1`) and **npm** `v9+`

### 1. Install Dependencies
From the repository root:
```bash
npm run install:all
```

### 2. Configure Environment
Copy the example environment files before starting the apps:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 3. Run Backend & Frontend
Open two terminals from the repository root:

**Terminal 1 — Backend API (`http://localhost:4000`):**
```bash
npm run dev:backend
```

**Terminal 2 — Frontend SPA (`http://localhost:5173`):**
```bash
npm run dev:frontend
```

Open `http://localhost:5173` and click **1-Click Demo Login (Operations Manager)** (or sign in with `ops@sudu.ai` / `SuDuDemo2026!`).

---

## Stakeholder Pitch (Non-Technical)

Every day, plant managers and production planners lose hours manually cross-referencing spreadsheets, chasing overdue work orders, and deciding which line needs attention first. This Production Order Dashboard directly supports **SuDu AI's mission to automate 80% of routine operational decisions** by turning raw order queues into a self-prioritizing command center: instead of manually triaging hundreds of jobs, supervisors immediately see which orders are at risk of missing customer deadlines, understand *why* in plain language, and advance jobs across the shop floor with a single click—freeing operations teams to focus on high-value exception handling, supplier coordination, and continuous throughput optimization.

---

## System Architecture

```mermaid
flowchart LR
    Operator["Operations Manager (Browser)"] --> SPA["Vue 3 + Pinia + Tailwind SPA"]
    SPA -- "REST JSON + JWT Bearer" --> API["Express.js REST API"]

    subgraph Backend["Layered Node.js Backend"]
        API --> AuthMW["JWT Auth Middleware"]
        AuthMW --> Controllers["Controllers & Input Validators"]
        Controllers --> OrderSvc["Order Service"]
        Controllers --> PrioritySvc["AI Priority Scoring Engine"]
        OrderSvc --> DB[("SQLite DB (Indexed)")]
    end
```

### Monorepo Layout
```text
sudu-production-dashboard/
├── package.json                 # Root workspace scripts (install:all, dev, test, build)
├── README.md                    # Documentation, architecture, roadmap & AI Usage Log
├── backend/
│   ├── src/
│   │   ├── app.js               # Express app factory (exported for Supertest)
│   │   ├── server.js            # Server bootstrap & graceful shutdown
│   │   ├── config/env.js        # Centralized environment configuration
│   │   ├── db/
│   │   │   ├── database.js      # SQLite wrapper (schema, indexes, file persistence & :memory:)
│   │   │   └── seed.js          # 25 realistic manufacturing orders with dynamic due dates
│   │   ├── middleware/          # JWT auth guard & centralized error/404 handlers
│   │   ├── validators/          # Strict input validation for create/update payloads
│   │   ├── services/            # Order service, Auth service & AI Priority Scoring engine
│   │   ├── controllers/         # HTTP request/response handlers
│   │   └── routes/              # /api/auth and /api/orders route definitions
│   └── tests/                   # Jest + Supertest unit & integration suites
└── frontend/
    ├── src/
    │   ├── api/client.js        # Fetch wrapper with Bearer token & 401 session handling
    │   ├── stores/              # Pinia stores (authStore, orderStore)
    │   ├── components/          # Modular UI (LoginView, KpiSummaryBar, OrderTable, PriorityBadge, etc.)
    │   └── __tests__/           # Vitest + Vue Test Utils component tests
    └── vite.config.js           # Vite + Tailwind v4 + /api dev proxy
```

---

## REST API Reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service health check |
| `POST` | `/api/auth/login` | Public | Authenticates user and returns `{ token, user }` |
| `GET` | `/api/auth/me` | JWT | Validates active Bearer token and returns user profile |
| `GET` | `/api/orders` | JWT | Paginated order list with `page`, `limit`, `search`, `status`, `sortBy`, `sortOrder`, and KPI `summary` |
| `POST` | `/api/orders` | JWT | Creates a validated production order (`201 Created`) |
| `PATCH` | `/api/orders/:id` | JWT | Updates status explicitly (`{ "status": "Completed" }`) or cycles sequentially (`{}`) |

### Example `POST /api/orders` Payload
```json
{
  "productName": "CNC Precision Servo Housing",
  "quantity": 500,
  "dueDate": "2026-12-26"
}
```

### AI-Driven Priority Score Formula (0–100)
Computed server-side in `backend/src/services/priorityService.js`:
- **Due Date Urgency (`0–65 pts`)**: Overdue orders score `65`; orders due within `0–2` days score `55–62`; urgency tapers smoothly for later deadlines.
- **Batch Volume Load (`0–25 pts`)**: Tiered weighting from `5 pts` (`< 50` units) up to `25 pts` (`≥ 1,000` units) to reflect machine-hour capacity impact.
- **Execution Risk Modifier (`0–10 pts`)**: `Pending` orders within 5 days of deadline receive `+10 pts` to surface unstarted bottlenecks before SLAs slip; `In Progress` orders receive `+3 pts`.
- **Completed Orders**: Automatically score `0` (`Done`) so finished jobs drop out of active priority queues.

---

## Technical Choices & Trade-Offs

- **Vue 3 (Composition API) + Pinia + Tailwind CSS v4**: Clean reactivity, lightweight modular stores (`authStore` and `orderStore`), and fast utility-first styling with zero runtime CSS overhead.
- **Layered Express Backend (`routes → controllers → services → db`)**: Decouples HTTP transport from business logic and database access, making unit testing and future microservice extraction straightforward.
- **SQLite via `sql.js` (WASM)**: Originally scoped with `better-sqlite3`, but native C++ compilation failed on Node 24/Windows without Visual Studio C++ Build Tools. Switching to `sql.js` delivers full SQLite SQL, indexes, and disk persistence with **zero native build dependencies** across Node 18–24 on Windows, macOS, and Linux.
- **Dynamic Seed Dates**: Seed due dates are computed relative to the current UTC date so reviewers always see realistic overdue, due-today, upcoming, and completed distributions regardless of when the repo is evaluated.

---

## Scalability & Microservices Roadmap

While this implementation cleanly handles thousands of orders on a single node via SQLite indexes (`idx_orders_status`, `idx_orders_due_date`, `idx_orders_status_due_date`) and server-side pagination, scaling to **multi-plant enterprise workloads (100,000+ orders/day)** would evolve through four clear phases:

1. **Database & Query Scaling**:
   - Migrate from SQLite to **PostgreSQL** with connection pooling (PgBouncer), read replicas for dashboard analytics, and **keyset (cursor-based) pagination** to avoid `OFFSET` degradation on deep pages.
   - Persist pre-computed `priority_score` columns updated via scheduled background workers/triggers so `ORDER BY priority_score DESC` executes entirely inside a PostgreSQL B-tree index.
2. **Caching & Read Acceleration**:
   - Introduce **Redis** to cache high-frequency KPI summary aggregations (`GET /api/orders` summary counts) with event-driven cache invalidation on order mutations.
3. **Service Decomposition (Microservices)**:
   - **API Gateway / BFF**: Centralized JWT verification, rate limiting, and request routing.
   - **Order Service**: Owns order lifecycle state machine and audit logs.
   - **AI Priority & Scheduling Service (Python/FastAPI)**: Replaces the deterministic heuristic with an ML model factoring in historical machine downtime, BOM material lead times, and operator shift capacity.
   - **Notification Service**: Consumes critical-priority alerts via **Kafka / RabbitMQ** to push Slack, Lark, or email escalations to plant supervisors.
4. **Horizontal Scaling & Observability**:
   - Stateless containerized services behind a Load Balancer (Kubernetes / ECS), structured JSON logging, OpenTelemetry tracing, and Prometheus/Grafana SLA dashboards.

---

## Testing Strategy

All automated tests run cleanly with a single command from the repository root:

```bash
npm test
```

- **Backend (`backend/tests/` — Jest + Supertest, 14 tests)**:
  - Runs against an isolated in-memory SQLite instance (`:memory:`) per test suite for fast, deterministic execution with zero side effects.
  - `priorityService.test.js`: Verifies overdue critical scoring, completed-order zeroing, distant small-batch scoring, and pending vs. in-progress risk weighting.
  - `auth.test.js`: Verifies JWT login, `401` on invalid credentials, `401` on unauthenticated `/api/orders` access, and `/api/auth/me` token verification.
  - `orders.test.js`: Verifies paginated `GET /api/orders`, search + status filtering, `POST /api/orders` creation and `400` field-level validation errors, `PATCH /api/orders/:id` status cycling & explicit updates, and `404`/`400` error handling.
- **Frontend (`frontend/src/__tests__/` — Vitest + Vue Test Utils, 5 tests)**:
  - `PriorityBadge.spec.js`: Verifies score/tier rendering and accessible breakdown popover toggling (`aria-expanded`, `role="region"`).
  - `OrderTable.spec.js`: Verifies order row rendering, one-click status advance event emission, and direct status dropdown updates.

---

## Assumptions

- Demo accounts (`ops@sudu.ai` / `SuDuDemo2026!`) are seeded in-memory on startup for frictionless evaluation; a production deployment would back authentication with an enterprise SSO/IdP (OAuth2/OIDC) and rotating refresh tokens.
- `dueDate` is stored as an ISO calendar date (`YYYY-MM-DD`) evaluated against UTC midnight so priority urgency is consistent across time zones.
- Status transitions allow both fast one-click cycling (`Pending → In Progress → Completed`) and direct overrides (e.g., reopening a completed order for rework).

---

## AI Usage Log

> Per SuDu AI's assessment guidelines, this section documents the real prompts used with an AI coding assistant (Antigravity) during development, key outputs generated, and how each output was reviewed, tested, or customized.

### 1. Architecture & Monorepo Planning
- **Prompt Summary**: Shared the SuDu AI pre-interview task specification (Vue 3 + Pinia frontend, Express + SQLite backend, pagination/search/filter, AI Priority Score, JWT auth with 1-click demo login, testing, and documentation) and asked for a clean folder structure and architecture plan before writing code.
- **AI Output**: Proposed a monorepo layout (`frontend/` + `backend/`), layered Express structure (`routes → controllers → services → db`), SQLite schema with composite indexes, a 3-factor Priority Score model (urgency, batch volume, execution risk), and two open UX decisions (auth scope & status update interaction).
- **Review & Customization**: Confirmed protecting all `/api/orders` routes behind JWT with a 1-click Demo Login landing screen, and approved pairing a 1-click "Advance Status" button with a compact direct status dropdown for rework/reopen flexibility.

### 2. Backend API, SQLite Layer & Priority Engine
- **Prompt Summary**: Proceeded with implementing the Express API, SQLite persistence + realistic manufacturing seed data, JWT auth middleware, input validators, and the AI Priority Score service.
- **AI Output**: Generated the layered backend modules and initially configured `better-sqlite3` as the SQLite driver.
- **Review & Customization**: During `npm install`, `better-sqlite3` failed to compile on Node `v24.22.1` (Windows) due to missing prebuilt binaries and C++ build tools. Rather than requiring reviewers to install native toolchains, we replaced `better-sqlite3` with `sql.js` (WASM SQLite) behind a clean `SqliteDatabase` abstraction supporting both disk persistence and `:memory:` databases for Jest tests. Verified all 14 backend unit and integration tests passed cleanly.

### 3. Frontend Vue 3 + Pinia Dashboard UI
- **Prompt Summary**: Implemented the Vue 3 Composition API + Pinia + Tailwind CSS v4 frontend matching the backend API contract, including KPI metrics, debounced search, status filter pills, sort controls, responsive desktop table + mobile cards, accessible Create Order modal, and interactive AI Priority Breakdown badges.
- **AI Output**: Generated `authStore`, `orderStore`, `api/client.js`, and 7 modular Vue components with ARIA labels, keyboard Escape handling, and responsive Tailwind layouts.
- **Review & Customization**: Verified that 401 responses automatically clear expired sessions and return cleanly to the login screen, confirmed client-side + server-side field validation alignment in `CreateOrderModal.vue`, and validated the full production bundle with `vite build`.

### 4. Automated Testing & Documentation
- **Prompt Summary**: Authored backend Jest/Supertest suites, frontend Vitest/Vue Test Utils suites, and the comprehensive `README.md` (including the scalability roadmap, stakeholder pitch, and this AI Usage Log).
- **AI Output**: Produced 3 backend test suites (14 tests), 2 frontend component test suites (5 tests), and structured documentation.
- **Review & Customization**: Executed both test suites end-to-end (`npm test`) and verified live backend + frontend integration before finalizing the repository.
