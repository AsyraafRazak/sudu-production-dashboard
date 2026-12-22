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

- **Vue 3 + Pinia + Tailwind CSS**: Vue 3's Composition API keeps components small and readable, Pinia separates auth and order state cleanly (`authStore`, `orderStore`), and Tailwind speeds up responsive styling without maintaining large custom CSS files.
- **Layered Express API (`routes → controllers → services → db`)**: Separating HTTP handling, business rules, and database queries keeps each file focused, makes unit testing easy, and allows services to be extracted later without rewriting the app.
- **SQLite via `sql.js`**: Zero-setup relational database with real SQL indexes and disk persistence. Unlike `better-sqlite3`, `sql.js` requires no C++ compiler on Windows or cloud hosts, so anyone can clone and run the project immediately.
- **Dynamic Seed Dates**: Sample due dates are generated relative to today's date so the dashboard always displays realistic overdue, urgent, upcoming, and completed orders whenever it is reviewed.

---

## Scalability & Microservices Roadmap

### Current Capacity (Thousands of Orders)
Today's setup already handles thousands of orders smoothly using:
- **Database indexes** (`status`, `due_date`, and `(status, due_date)`) to keep filtering and sorting fast.
- **Server-side pagination** (`page` & `limit`) so the browser only loads 10 rows at a time instead of the entire table.

### Scaling to Enterprise Workloads (100,000+ Orders)
As traffic and factory sites grow, the system can scale step by step without a full rewrite:

1. **Upgrade the Database (SQLite → PostgreSQL)**:
   - Move from single-file SQLite to **PostgreSQL** to handle many concurrent users writing at the same time.
   - Store the `priority_score` in an indexed column (updated whenever an order changes or on a daily schedule) so sorting by priority stays fast even on huge tables.
   - Switch from page-number (`OFFSET`) pagination to **cursor-based pagination** for consistently fast deep browsing.
2. **Add Caching (Redis)**:
   - Cache the dashboard KPI summary counts (Total, Pending, In Progress, Critical) in **Redis** so repeated page loads don't recount the whole database. Clear or refresh the cache only when an order is created or updated.
3. **Split into Microservices**:
   - **Order Service**: Handles creating, updating, and listing production orders.
   - **AI Priority Service**: Runs independently (e.g., Python/FastAPI) to calculate priority scores using real factory data (machine downtime, material stock, shift capacity).
   - **Notification Service**: Listens for new "Critical" order events (via a message queue like RabbitMQ or Kafka) and sends alerts to supervisors via email, Slack, or Lark.
4. **Load Balancing & Multiple Instances**:
   - Because authentication uses stateless **JWT tokens** (no server-side session storage), we can run multiple copies of the API behind a **Load Balancer** to handle higher traffic and stay online if one server restarts.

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

> Per SuDu AI's assessment guidelines, this section documents the prompts used with an AI coding assistant (**Antigravity**), the key outputs generated, and how every module was reviewed, verified, customized, and committed phase by phase.

### 1. Initial One-Shot Full-Stack Generation (Pre-Task Specification)
- **Prompt Provided**:
  > *"Build a Production Order Dashboard for SuDu AI's ERP platform based on the Senior Full Stack Developer Pre-Task specification:*
  > - *Frontend: Vue 3 SPA with Pinia state management and responsive, accessible UI (Order ID, Product Name, Quantity, Status, Due Date), a Create Order form, and status update controls.*
  > - *Backend: Node.js + Express REST API (`GET /api/orders`, `POST /api/orders`, `PATCH /api/orders/:id`) with input validation, error handling, and SQLite database persistence + seed data.*
  > - *Testing: Backend unit/integration tests (Jest + Supertest) and frontend component tests (Vitest + Vue Test Utils).*
  > - *Bonus features: JWT authentication (with a 1-click demo login for easy evaluation) and an AI-driven Priority Score based on Due Date and Quantity.*
  > - *Documentation: README with setup instructions, technical choices, architecture diagram, scalability/microservices roadmap, non-technical stakeholder pitch, and testing strategy.*
  > *Structure it cleanly as a monorepo (`backend/` + `frontend/`) with modular, production-ready code."*
- **AI Output**:
  - Generated the full monorepo (`backend/` + `frontend/`), layered Express API (`routes → controllers → services → validators → db`), SQLite schema with composite indexes and 25 dynamic-date seed orders, deterministic 3-factor AI Priority Scoring engine (`priorityService.js`), JWT auth flow, Vue 3 + Pinia + Tailwind CSS v4 dashboard (9 modular components), 14 backend Jest/Supertest tests, 5 frontend Vitest tests, and the initial `README.md`.
- **Phased Code Review, Customization & Git Commit Workflow**:
  Instead of committing everything blindly in one giant commit, I reviewed, tested, and committed the generated codebase layer by layer to verify every component and understand how each piece fits together:
  1. **Workspace & Backend Foundation (`a436045`, `b7d22d8`)**: Reviewed root scripts, `.env.example`, `env.js`, and SQLite persistence. Caught a native C++ build failure with `better-sqlite3` on Node 24/Windows and switched to `sql.js` (WASM SQLite) behind a clean `SqliteDatabase` wrapper supporting both disk persistence and `:memory:` testing.
  2. **AI Priority Engine & Auth (`212679f`, `e832025`)**: Verified the 0–100 priority scoring weights (urgency, batch volume, execution risk) and JWT bearer token protection across `/api/orders`.
  3. **Orders API & Express Wiring (`3e7674a`, `f68fc95`)**: Reviewed server-side pagination, search/filter/sort queries, input validation rules, Helmet/CORS middleware, and centralized error handling.
  4. **Backend Tests (`4746173`)**: Executed Jest + Supertest suites (`14/14` passing) against isolated in-memory SQLite instances.
  5. **Frontend Architecture & UI (`88add84`, `4dd3a3b`, `788aa37`)**: Reviewed Vite proxy setup, `client.js` 401 session reset handling, Pinia stores (`authStore`, `orderStore`), responsive desktop table + mobile cards, accessible Create Order modal, and interactive AI Priority Breakdown popovers.
  6. **Frontend Tests & Documentation (`ee725cf`, `926aa88`)**: Verified Vitest component suites (`5/5` passing), `vite build`, and full README documentation.

### 2. Cloud Deployment, CORS Troubleshooting & SuDu.Ai Branding
- **Prompts Provided**:
  > 1. *"Give me a plan on how to deploy this project (Render for backend, Vercel for frontend)."*
  > 2. *"This is my Vercel URL (`https://sudu-production-dashboard-silk.vercel.app/`) and Render URL (`https://sudu-production-dashboard-14qh.onrender.com/`), but I still get a CORS error — can you check?"*
  > 3. *"Update the README with the live demo links, and change the placeholder logo to match the official SuDu.Ai logo."*
- **AI Output**:
  - Produced a Render + Vercel deployment plan highlighting required environment variables (`CORS_ORIGIN`, `JWT_SECRET`, `DB_PATH`, `VITE_API_BASE_URL`).
  - Inspected the live deployment's network traffic and identified that the `OPTIONS` preflight returned `204` without `Access-Control-Allow-Origin` due to an exact-match/trailing-slash mismatch on `CORS_ORIGIN` in Render.
  - Created `SuDuLogo.vue` and `favicon.svg` matching SuDu.Ai's branding, updated `AppHeader.vue`, `LoginView.vue`, and `index.html`, and added the **Live Demo** section to `README.md`.
- **Review & Verification (`bc486fd`)**:
  - Updated `CORS_ORIGIN` on Render without a trailing slash, re-tested live **1-Click Demo Login** end-to-end (`200 OK` with zero CORS/console errors), verified all frontend tests (`5/5`) and production build (`vite build`), and pushed the final updates to `main`.
