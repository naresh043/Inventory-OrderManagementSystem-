# Project Status Report

| Field | Value |
| --- | --- |
| **Product** | **StockPulse** — Inventory & Order Management System |
| **Last Updated** | 2026-12-28 |
| **Repository Layout** | Unified monorepo (`client/` + `server/`) with single root `.git` |
| **Overall Status** | **Redesigned UI + Interactive Demo Sandbox Complete — Backend Pre-Production Hardening Pending** |
| **Demo Credentials** | `demo@stockpulse.app` / `Demo@2026` *(Client-side isolated sandbox with live 4-role switcher)* |
| **Client Lint** | Passing (0 errors, 0 warnings) |
| **Client Build** | Passing (`vite build` succeeded with 0 chunk-size warnings) |
| **Server Syntax Check** | Passing (`server/src/server.js` & `server/src/app.js`) |

---

## 1. Completed Milestones

### Full Frontend Rebuild — StockPulse Design System (2026-12-28)
- [x] Replaced stock PrimeReact `lara-light-indigo` UI with a cohesive **Deep Pine Obsidian (`#0B1716`) + Vivid Emerald-Teal (`#0D9488`) + Warm Amber (`#D97706`)** design system in Tailwind CSS v4 (`client/src/index.css`) using `Plus Jakarta Sans`, `Inter`, and `JetBrains Mono`.
- [x] Installed `lucide-react`, `recharts`, `framer-motion`, `sonner`, `clsx`, and `tailwind-merge`; removed all `primereact`, `primeicons`, and `react-spinners` imports from `client/src/`.
- [x] Built a reusable design-system library under `client/src/components/ui/` (`Button`, `Badge`, `Card`, `Input`, `PasswordInput`, `Textarea`, `Select`, `SearchInput`, `Modal`, `Drawer`, `ConfirmDialog`, `Tabs`, `Pagination`, `PageHeader`, `StatCard`, `Avatar`, `EmptyState`, `Skeleton`) plus geometric SVG `BrandLogo`.
- [x] Built full **Landing Page** (`/`, `LandingPage.jsx`) with sticky glass navbar, interactive role-switching dashboard preview (with Recharts area chart), Bento features grid, interactive RBAC Role Explorer, 3-step workflow pipeline, Gemini AI Copilot role preview, CTA band, and footer.
- [x] Rebuilt **Login** (`/login`, `Login.jsx`) and added **Public Signup** (`/signup`, `SignupPage.jsx` with password strength meter) using matching split-screen layouts.
- [x] Rebuilt **Executive Dashboard** (`/dashboard`, `Dashboard.jsx`) with role-adapted KPI cards, animated counters, Recharts bar/donut charts, recent orders table, and low-stock depletion gauges.
- [x] Rebuilt **Products Catalog** (`/products`, `ProductsPage.jsx`) with server-side pagination, Table/Grid toggle, category & stock-health filters, CSV export, SKU generator, full schema fields (`description`, `reorderLevel`), details drawer, and soft-delete confirm dialog.
- [x] Rebuilt **Orders Management** (`/orders`, `OrdersPage.jsx`) with multi-item `OrderForm.jsx` (live stock checks, auto-calculated totals, optional phone & notes), status pipeline filter pills, inline status updater (`PUT /api/v1/orders/:id/status`), invoice-style drawer with status stepper, and CSV export.
- [x] Rebuilt **Stock & Audit Ledger** (`/stock`, `StocksPage.jsx`) with `Current Stock`, `Movement History`, and `Analytics` (Recharts) tabs, direction toggle + live projected stock preview in `UpdateStockModal.jsx`, change-type filter, and CSV audit export.
- [x] Rebuilt **Users & Roles** (`/users`, `UserPage.jsx`) with debounced server-side search, role filter, server-side pagination, visual role cards, deactivate confirm dialog with error toast, and backend-accurate RBAC Permission Matrix (`RolesList.jsx`).
- [x] Built **AI Operations Copilot** (`/ai-assistant`, `AiAssistantPage.jsx`) wired to `POST /api/v1/ai/chat` with role-scoped starter prompts, safe text formatting, copy button, and typing indicator.
- [x] Built **My Profile** (`/profile`, `ProfilePage.jsx`) synced with `GET /api/v1/auth/me`, showing role badge, permissions, guardrails, and session status.
- [x] Upgraded **App Shell** (`MainLayout.jsx`, `Sidebar.jsx`, `AccountSidebar.jsx`) with collapsible dark sidebar, mobile slide-over drawer, glass topbar, and **Ctrl+K / ⌘K** `CommandPalette.jsx`.
- [x] Rebuilt **403 (`AccessDenied.jsx`)** and **404 (`NotFound.jsx`)** pages.

### Interactive Demo Mode for Judges & Interviewers (2026-12-28)
- [x] Added dedicated demo credentials (`demo@stockpulse.app` / `Demo@2026`) visibly surfaced on `/login` with **Copy**, **Fill Form**, and **Launch Live Demo** actions, plus a **"Try Live Demo"** CTA on the Landing Page (`/`).
- [x] Created realistic local seed dataset (`client/src/demo/demoData.js`: 8 users, 14 products, 10 orders across all 6 statuses, 14 stock logs across all 5 movement types) and isolated browser-storage mock API adapter (`client/src/demo/demoStore.js`).
- [x] Supports full sandbox CRUD (creating products, placing multi-item orders with automatic stock deduction & audit logs, adjusting stock, updating order statuses, managing users, simulated role-scoped AI chat) without hitting or modifying the production MongoDB database.
- [x] Added a **Demo Sandbox Topbar Strip** inside `MainLayout.jsx` featuring an instant **Role Switcher** (`Admin` / `Sales` / `Warehouse` / `Viewer`), **Reset Data**, and **Exit Demo** controls.

### Architecture, Routing & Bug Fixes
- [x] Split RTK Query cache tags in `client/src/store/slices/apiSlice.js` into `Dashboard`, `Users`, `Products`, `Orders`, `Stock` with automatic invalidation across mutations and transparent demo-mode routing.
- [x] Wired real server-side pagination (`page`, `limit`, `totalPages`) on Products and Users, plus search/role query params on Users and `changeType` filtering on Stock Logs.
- [x] Aligned UI RBAC with backend routes (`warehouse` can browse `/products`; `admin` can create orders, update order status, and update stock; `sales` can update status on own orders; removed inaccurate `"View Users"` from Viewer role list).
- [x] Added `React.lazy` + `<Suspense>` route splitting and Vite `manualChunks` (`react-vendor`, `state-vendor`, `motion-vendor`, `charts-vendor`) — eliminated the >500 kB chunk warning.
- [x] Fixed `html, body { overflow-y: hidden }` scrolling trap so public pages and mobile views scroll naturally.
- [x] Completed visual QA fixes (sticky navbar opacity `.glass-dark` / `.glass-light`, Recharts preview `Mon`–`Sun` labels & instant curve rendering, clean Warehouse AI preview quotes).

### Earlier Monorepo & Server Milestones
- [x] Consolidated `client/` and `server/` into a single monorepo with root `.git`, `.gitignore`, `package.json`, `README.md`, and `.env.example` templates.
- [x] Configured flexible local/cloud API URLs (`client/src/config/env.js`) and CORS allowlist (`server/src/config/cors.js`).
- [x] Moved MongoDB URI out of `server/src/config/db.js` into `server/.env`; hardened `server.js`, JSON 404/error handlers, signup forced `viewer` role, `sales` ownership guards, `dashboardService` `countDocuments`, `stockService` numeric validation, `geminiService` key checks, and `userController` pagination.

---

## 2. Module & Feature Status Matrix

| Module | Backend | Frontend | Demo Mode | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| **Landing Showcase (`/`)** | N/A | Complete | Complete | **Ready** | Interactive preview, Role Explorer, AI demo, Try Live Demo CTA |
| **Auth (Login / Signup / Logout / Me)** | Complete | Complete | Complete | **Ready** | Stateless JWT + `demo@stockpulse.app` / `Demo@2026` sandbox entry |
| **Auth (Refresh Token)** | Partial | Not Built | N/A | **Incomplete** | `/auth/refresh` exists; login/signup do not yet issue refresh tokens |
| **Dashboard (`/dashboard`)** | Complete | Complete | Complete | **Ready (API Scoping Backlog)** | Role-adapted UI + Recharts; `/dashboard/admin` still returns full payload to all roles |
| **Products Catalog (`/products`)** | Complete | Complete | Complete | **Ready** | Table/Grid, server pagination, SKU generator, CSV export, soft delete |
| **Orders Management (`/orders`)** | Complete | Complete | Complete | **Ready (Atomicity Backlog)** | Multi-item builder, phone/notes, status updates, timeline drawer, CSV export |
| **Stock & Audit Logs (`/stock`)** | Complete | Complete | Complete | **Ready** | Current stock, history, analytics charts, live projection modal, CSV export |
| **Users & Roles (`/users`)** | Complete | Complete | Complete | **Ready** | Server search/role filter/pagination, deactivate confirm, RBAC matrix |
| **AI Copilot (`/ai-assistant`)** | Complete | Complete | Complete | **Ready** | Live Gemini `gemini-2.5-flash` when backend key is set; smart simulated replies in Demo Mode |
| **Profile (`/profile`)** | Complete | Complete | Complete | **Ready** | Live `/auth/me` sync, permissions & guardrails view |
| **Error Pages (`/access-denied`, `*`)** | JSON 404/err | Complete | Complete | **Ready** | Role-aware 403 and branded 404 pages |
| **GitHub Actions CI** | Outdated | Outdated | N/A | **Action Needed** | Remote CI branch still expects root `npm ci` |
| **Automated Tests** | None | None | None | **Not Started** | No unit/integration test suite yet |

---

## 3. Verification Results (2026-12-28)

| Check | Scope | Result |
| --- | --- | --- |
| **Unused legacy imports** | Searched `client/src` for `primereact`, `primeicons`, `react-spinners` | Passed (**0 references**) |
| **Client ESLint** | `npm --prefix client run lint` | Passed (**0 errors, 0 warnings**) |
| **Client production build** | `npm --prefix client run build` | Passed (**0 chunk-size warnings**; vendor & route chunks split cleanly) |
| **Server syntax check** | `npm run check:server` | Passed |
| **SPA route preview probe** | Verified `/`, `/login`, `/signup`, `/dashboard`, `/products`, `/orders`, `/stock`, `/users`, `/ai-assistant`, `/profile`, `/access-denied`, `/Logoo.png` | Passed (`200 OK` on all routes & asset) |
| **Browser Visual QA** | Inspected Landing Page, Login (with demo card), Signup, 404, Demo Mode launch, Dashboard, Role Switcher, and interactive controls | Passed (0 console/page errors; authenticated live MongoDB/Gemini flows not runnable offline) |

> **Offline Verification Note:** Live MongoDB Atlas CRUD and real Google Gemini API replies require outbound network access and valid `server/.env` secrets. Demo Mode (`demo@stockpulse.app` / `Demo@2026`) works completely offline and online with simulated local data.

---

## 4. Open Issues, Risks & Backlog

### P0 — Critical (Before Public Production Use)
1. **Rotate exposed historical credentials**: Rotate MongoDB password, `JWT_SECRET`, and `GEMINI_API_KEY` if not already rotated after prior commits.
2. **Hosted CORS origin**: Ensure your deployed frontend URL (Netlify) is set in `CLIENT_URL` or `CORS_ORIGINS` on Render/backend hosting.

### P1 — High (Backend Hardening)
3. **Dashboard payload scoping**: Restrict `GET /api/v1/dashboard/admin` fields returned per role instead of sending full `totalUsers` / `recentOrders` to every caller.
4. **Order creation atomicity**: Wrap `createOrder` stock checks/decrements in a MongoDB transaction (or atomic conditional `$gte` updates) and deduplicate repeated product IDs in `items`.
5. **Mass-assignment & input validation**:
   - Add explicit field allowlists in `productService.js` (`createProduct` / `updateProduct`).
   - Add password length (min 6) & clean error messages in `userController.js` (`createUser`).
   - Validate positive integer quantities up front in `orderController.js` (`createOrder`).
   - Return `409 Conflict` for duplicate emails in `authController.js` `signup`.
6. **Refresh token flow**: Issue refresh tokens on login/signup, configure `JWT_REFRESH_SECRET`, and wire silent refresh.
7. **CI workflow update**: Update `.github/workflows/ci.yml` on `origin/ci/add-github-actions-ci` for the `client/` + `server/` monorepo layout.

### P2 — Medium / Low (Cleanup & Testing)
8. **Unused legacy packages & files**: Uninstall unused `primereact`, `primeicons`, `react-spinners`, and `dotenv` from `client/package.json`; remove or adopt legacy `client/src/api/productApi.js`, `client/src/store/slices/productSlice.js`, `client/src/components/dashboard/DashboardCard.jsx`, and `client/src/styles/Login.css`.
9. **Automated tests**: Add backend service/route tests and frontend component/demo-adapter tests.
10. **Optional real DB demo seed script**: If live MongoDB-backed demo login is desired later, add a manual CLI seed script with environment-supplied credentials and read-only guardrails.
