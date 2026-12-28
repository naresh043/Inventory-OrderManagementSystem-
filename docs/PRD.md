# Product Requirements Document (PRD)

## StockPulse — Inventory & Order Management System

| Field | Value |
| --- | --- |
| **Product Name** | **StockPulse** — Role-Based Inventory & Order Management System |
| **Version** | 2.0.0 *(Full UI Rebuild + Interactive Demo Mode)* |
| **Last Updated** | 2026-12-28 |
| **Repository Type** | Single-repository monorepo (`client/` + `server/`) |
| **Frontend Stack** | React 19, Vite 7, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons, Sonner, Redux Toolkit (RTK Query + Slices), React Router 7, Axios |
| **Backend Stack** | Node.js, Express 5, MongoDB / Mongoose 9, JWT, bcryptjs, validator, Google Gemini REST API |
| **Deployment Targets** | Frontend: Netlify (`client/netlify.toml`) · Backend: Render / Node.js host (`server/`) |
| **Demo Access** | `demo@stockpulse.app` / `Demo@2026` *(Client-side isolated sandbox with instant 4-role switcher)* |
| **Status** | MVP + Redesigned UI + Interactive Demo Ready (Backend hardening backlog tracked in [PROJECT_STATUS.md](PROJECT_STATUS.md)) |

---

## 1. Executive Summary

**StockPulse** is a full-stack Role-Based Inventory & Order Management System that enables organizations to manage users, products, customer orders, and stock audit trails with strict **Role-Based Access Control (RBAC)**, **JWT authentication**, and a **role-aware Gemini AI Copilot**.

Version 2.0 delivers a complete frontend rebuild with a cohesive **Deep Pine Obsidian (`#0B1716`) / Emerald-Teal (`#0D9488`) / Warm Amber (`#D97706`)** design system, public marketing Landing Page, public Signup flow, interactive Recharts dashboards, multi-item order builder, stock analytics, AI Copilot interface, Profile page, global `Ctrl+K` Command Palette, and a zero-risk **Interactive Demo Mode** allowing recruiters, judges, and interviewers to explore every screen and role without risking production data or waiting on backend cold starts.

---

## 2. Goals & Non-Goals

### Goals
1. Provide secure JWT-based authentication and role-restricted access across both UI and API layers.
2. Showcase the product via a high-craft public **Landing Page** (`/`) and split-screen **Login** / **Signup** flows.
3. Offer a **1-click Interactive Demo Mode** (`demo@stockpulse.app` / `Demo@2026`) with realistic seeded data, full local CRUD, and live role switching across all 4 roles.
4. Enable centralized product catalog management with low-stock reorder thresholds, Table/Grid views, and CSV exports.
5. Support end-to-end multi-item order creation with live stock checks, automatic deduction, status timeline progression, and immutable audit logs.
6. Maintain a traceable stock movement history (`restock`, `sale`, `adjustment`, `damage`, `return`) with live projected updates and analytics charts.
7. Deliver a role-adapted dashboard with real-time Recharts visualizations and low-stock alert gauges.
8. Provide a role-aware AI Operations Copilot UI connected to `POST /api/v1/ai/chat` (Google Gemini `gemini-2.5-flash`).

### Non-Goals (v2.0)
- Payment gateway processing, invoicing PDFs, tax or shipping carrier integrations.
- Multi-tenant organization management or multi-warehouse transfers.
- Real-time WebSocket push updates or email/SMS notification delivery.
- Automated supplier purchase orders.

---

## 3. Interactive Demo Mode (Judges & Interviewers)

To let evaluators inspect the entire application immediately without risking production MongoDB data, hardcoding real backend passwords, or waiting on cloud cold starts:

| Field | Value |
| --- | --- |
| **Demo Email** | `demo@stockpulse.app` |
| **Demo Password** | `Demo@2026` |
| **Default Role** | `admin` *(full access to every page & control)* |
| **Entry Points** | **"Try Live Demo"** button on `/` · **"Launch Live Demo"** / **"Fill Form"** card on `/login` · Typing credentials into `/login` |
| **Persistence** | Local browser storage (`sp_demo_mode`, `sp_demo_db`, `sp_demo_role`) — survives refreshes during a review session |
| **Isolation** | Requests bypass the network inside `apiSlice.js` (`baseQueryWithReauth`) and `AuthContext.jsx`; real backend JWT auth and MongoDB remain 100% untouched |

### Seed Dataset (`client/src/demo/demoData.js`)
- **8 Users** across Admin, Sales, Warehouse, and Viewer roles.
- **14 Products** across 6 categories mixing Healthy, Low Stock, and Out of Stock items.
- **10 Orders** spanning all 6 lifecycle statuses (`pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`) with multi-line items, phone numbers, and notes.
- **14 Stock Logs** spanning all 5 movement types (`restock`, `sale`, `adjustment`, `damage`, `return`).

### Demo Controls (`MainLayout.jsx`)
- **Live Role Switcher** (`Admin` / `Sales` / `Warehouse` / `Viewer`) — instantly updates sidebar links, KPIs, page permissions, and RBAC guards.
- **Reset Data** — restores the initial seed snapshot cleanly.
- **Exit Demo** — clears local demo keys and returns to `/login`.
- **Smart Simulated AI Copilot** — generates role-scoped responses referencing live demo sandbox counts (low-stock SKUs, active orders, permissions).

---

## 4. User Roles & RBAC Matrix

Four roles exist across both backend (`server/src/models/User.js`) and frontend (`client/src/utils/constants.js`):

| Role | Identifier | Summary |
| --- | --- | --- |
| **Admin** | `admin` | Full control across users, products, orders, stock, audit logs, dashboard, and AI Copilot. |
| **Sales Executive** | `sales` | Creates multi-item orders and manages status on own orders; views products, dashboard, and AI Copilot. |
| **Warehouse Staff** | `warehouse` | Adjusts stock levels, inspects audit logs & analytics; browses products read-only, dashboard, and AI Copilot. |
| **Viewer** | `viewer` | Default public signup role; read-only visibility into dashboard, products, orders, and AI Copilot. |

### Permission Alignment Matrix

| Capability | API Endpoint | Backend Roles | Frontend UI / Route |
| --- | --- | --- | --- |
| Public signup | `POST /api/v1/auth/signup` | Public (forced `viewer`) | `/signup` |
| Login / logout / profile | `/api/v1/auth/*` | Public login; auth `/me`, `/logout` | `/login`, `/profile`, Account Drawer |
| Refresh access token | `POST /api/v1/auth/refresh` | Valid refresh JWT | Not yet issued on login |
| View dashboard | `GET /api/v1/dashboard/admin` | All 4 roles | `/dashboard` *(UI role-adapted; API scoping on backlog)* |
| Users CRUD & role updates | `/api/v1/users/*` | `admin` | `/users` *(server search, role filter, pagination)* |
| List / view products | `GET /api/v1/products`, `/:id` | All 4 roles | `/products` *(visible in sidebar for all 4 roles)* |
| Create / edit / deactivate product | `POST/PUT/DELETE /api/v1/products` | `admin` | `/products` *(Admin only)* |
| Create order | `POST /api/v1/orders` | `admin`, `sales` | `/orders` *(Admin & Sales)* |
| List / view orders | `GET /api/v1/orders`, `/:id` | `admin`, `sales` (own), `viewer` | `/orders` |
| Update order status | `PUT /api/v1/orders/:id/status` | `admin`, `sales` (own) | `/orders` *(inline select + drawer)* |
| Update stock | `PUT /api/v1/stock/update` | `admin`, `warehouse` | `/stock` *(Admin & Warehouse)* |
| View stock logs | `GET /api/v1/stock/logs` | `admin`, `warehouse` | `/stock` *(History & Analytics tabs)* |
| AI Operations Copilot | `POST /api/v1/ai/chat` | All authenticated roles | `/ai-assistant` |

---

## 5. System Architecture

```mermaid
flowchart LR
    User["User / Judge (Browser)"] --> SPA["StockPulse SPA (React 19 + Vite 7)"]
    SPA --> Mode{"Demo Mode?"}
    Mode -->|"Yes (demo@stockpulse.app)"| Sandbox["Local Demo Adapter (client/src/demo/)"]
    Mode -->|"No (Real Account)"| API["Express 5 API (server/src/app.js)"]
    API --> MW["JWT Auth & RBAC Middlewares"]
    MW --> Ctrl["Controllers & Services"]
    Ctrl --> DB[("MongoDB (Mongoose 9)")]
    Ctrl --> Gemini["Google Gemini API (gemini-2.5-flash)"]
```

### Visual Design System
- **Dark Chrome**: Deep Pine Obsidian (`#0B1716` → `#0E1E1C` → `#122624`)
- **Primary Brand**: Emerald-Teal (`#0D9488`, hover `#0F766E`, dark accent `#2DD4BF`)
- **Secondary Accent**: Warm Amber (`#D97706` / `#F59E0B`)
- **Surfaces**: Sage-tinted alabaster (`#F4F7F6`), crisp white cards (`#FFFFFF`), fine borders (`#DCE4E1`)
- **Typography**: `Plus Jakarta Sans` (display), `Inter` (UI + `tabular-nums`), `JetBrains Mono` (SKUs, order numbers, IDs)

---

## 6. Repository & Frontend Structure

```text
Inventory-OrderManagementSystem-/
├── package.json                            # Root monorepo scripts
├── README.md                               # Quickstart + Demo credentials
├── docs/
│   ├── PRD.md                              # This document
│   └── PROJECT_STATUS.md                   # Live status, verification & backlog
├── client/
│   ├── index.html                          # Google Fonts + StockPulse metadata
│   ├── netlify.toml                        # Node 22 build & SPA redirects
│   ├── vite.config.js                      # Tailwind v4 + manualChunks vendor split
│   └── src/
│       ├── main.jsx                        # Redux Provider + MotionConfig + AuthProvider + Toaster
│       ├── App.jsx / App.css / index.css   # Design tokens, glass surfaces & scroll utilities
│       ├── api/axiosConfig.js              # Axios client (Bearer JWT, 401 handler, demo guard)
│       ├── config/env.js                   # Auto local vs cloud API URL
│       ├── context/AuthContext.jsx         # Auth + Demo Mode session lifecycle
│       ├── demo/
│       │   ├── demoData.js                 # Demo credentials & rich realistic seed dataset
│       │   └── demoStore.js                # Local storage mock API adapter & simulated AI
│       ├── layout/MainLayout.jsx           # Sidebar, Topbar, Demo Strip, CommandPalette, AccountDrawer
│       ├── routes/
│       │   ├── index.jsx                   # Lazy-loaded React Router v7 routes
│       │   └── roleRoutes.js               # Grouped role-specific sidebar menus
│       ├── store/slices/apiSlice.js        # Domain-tagged RTK Query + demo routing
│       ├── components/
│       │   ├── ui/                         # Custom Tailwind v4 + Framer Motion UI kit
│       │   ├── auth/PrivateRoute.jsx       # Auth & RBAC guard
│       │   ├── common/                     # BrandLogo, Sidebar, AccountSidebar, CommandPalette, GlobalLoader
│       │   ├── dashboard/                  # KpiCard, DashboardCard wrappers
│       │   ├── orders/OrderForm.jsx        # Multi-item order builder
│       │   ├── products/                   # ProductList, ProductCard, ProductForm, ProductDetails
│       │   ├── stocks/                     # CurrentStockTable, StockHistoryTable, UpdateStockModal
│       │   └── users/                      # UserList, UserForm, UserDetails, RolesList (RBAC matrix)
│       ├── pages/
│       │   ├── LandingPage.jsx             # / public showcase
│       │   ├── Login.jsx                   # /login split-screen + demo card
│       │   ├── SignupPage.jsx              # /signup public viewer registration
│       │   ├── dashboard/Dashboard.jsx     # /dashboard role-adapted analytics
│       │   ├── products/ProductsPage.jsx   # /products catalog
│       │   ├── orders/OrdersPage.jsx       # /orders fulfillment pipeline
│       │   ├── stocks/StocksPage.jsx       # /stock inventory, logs & analytics
│       │   ├── users/UserPage.jsx          # /users admin directory & roles matrix
│       │   ├── ai/AiAssistantPage.jsx      # /ai-assistant Gemini Copilot chat
│       │   ├── profile/ProfilePage.jsx     # /profile session & permissions
│       │   ├── AccessDenied.jsx            # /access-denied (403)
│       │   └── NotFound.jsx                # * (404)
│       └── utils/                          # cn, constants, formatters (INR/CSV), validators
└── server/                                 # Express 5 + Mongoose 9 REST API (unchanged v1 contracts)
```

---

## 7. Frontend Routes

| Route | Component | Allowed Roles | Key Capabilities |
| --- | --- | --- | --- |
| `/` | `LandingPage` | Public | Hero showcase, live interactive preview, Bento features, Role Explorer, AI preview, Try Live Demo |
| `/login` | `Login` | Public | Email/password auth, visible Demo Credentials card, Launch Live Demo |
| `/signup` | `SignupPage` | Public | Self-registration (forced `viewer`), live password strength meter |
| `/dashboard` | `Dashboard` | All authenticated | Role-adapted KPIs, Recharts bar/donut charts, recent orders, low-stock bars |
| `/products` | `ProductsPage` | All 4 roles | Server pagination, Table/Grid toggle, filters, SKU generator, CSV export, CRUD (Admin) |
| `/orders` | `OrdersPage` | `admin`, `sales`, `viewer` | Multi-item builder, status pills, inline status update, timeline drawer, CSV export |
| `/stock` | `StocksPage` | `admin`, `warehouse` | Current Stock, Movement History, Analytics charts, live projected stock modal, CSV export |
| `/users` | `UsersPage` | `admin` | Server search/filter/pagination, role preview modal, deactivate confirm, RBAC matrix |
| `/ai-assistant` | `AiAssistantPage` | All authenticated | Role-scoped Gemini Copilot chat (simulated in Demo Mode) |
| `/profile` | `ProfilePage` | All authenticated | `/auth/me` sync, permissions & guardrails summary |
| `/access-denied` | `AccessDenied` | Public | Role-aware 403 screen |
| `*` | `NotFound` | Public | Branded 404 screen |

---

## 8. Functional Requirements Summary

- **FR-1 Auth & Demo Access**: `POST /api/v1/auth/login`, `POST /api/v1/auth/signup` (forced `viewer`), `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`, plus isolated browser-side demo session (`demo@stockpulse.app` / `Demo@2026`).
- **FR-2 Role-Adapted Dashboard**: Displays role-relevant KPIs, real Recharts visualizations, latest 4 orders, and top 5 low-stock alerts (`Product.countDocuments` for true `lowStockCount`).
- **FR-3 Users & Roles (Admin)**: Create users, search/filter/paginate active directory (excluding self), edit roles with live capability preview, soft-deactivate, and inspect complete backend-aligned RBAC matrix.
- **FR-4 Products Catalog**: Server-paginated catalog with Table/Grid modes, stock-health bars, category & status filters, SKU auto-generator, `description` & `reorderLevel` fields, valuation drawer, CSV export, and soft delete.
- **FR-5 Orders Fulfillment**: Multi-item line builder with stock checks, optional `customerPhone` & `notes`, authoritative server price/subtotal totals, automatic stock deduction & audit logs, 6-stage lifecycle (`pending` → `delivered` / `cancelled`), inline status updates, and timeline drawer.
- **FR-6 Stock & Audit Ledger**: Direction toggle (`+`/`-`) with live projected stock preview, non-zero numeric & non-negative bounds, immutable `StockLog` entries (`restock`, `sale`, `adjustment`, `damage`, `return`), analytics charts, and CSV export.
- **FR-7 AI Operations Copilot**: Chat UI wired to `POST /api/v1/ai/chat` enforcing JWT role server-side (and smart local simulated responses in Demo Mode).
- **FR-8 UX, Navigation & Error Handling**: Collapsible dark sidebar, mobile drawer, `Ctrl+K` Command Palette, `sonner` toast feedback, lazy route splitting, 403/404 views, and JSON backend error envelopes.

---

## 9. API Specification (`/api/v1`)

| Method | Path | Auth / Roles | Query / Body | Status |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/signup` | Public | `{ name, email, password }` (forced `viewer`) | `201` |
| `POST` | `/auth/login` | Public | `{ email, password }` | `200` |
| `GET` | `/auth/me` | Authenticated | — | `200` |
| `POST` | `/auth/logout` | Authenticated | — | `200` |
| `POST` | `/auth/refresh` | Refresh JWT | `Authorization: Bearer <refreshToken>` | `200` |
| `POST` | `/users` | `admin` | `{ name, email, password, role? }` | `201` |
| `GET` | `/users` | `admin` | `role`, `search`, `page=1`, `limit=5` | `200` |
| `PUT` | `/users/:id/role` | `admin` | `{ role }` | `200` |
| `DELETE` | `/users/:id` | `admin` | Soft delete (`isActive=false`) | `200` |
| `POST` | `/products` | `admin` | `{ name, sku, price, stockQuantity?, reorderLevel?, category?, description? }` | `201` |
| `GET` | `/products` | All 4 roles | `page=1`, `limit=10` | `200` |
| `GET` | `/products/:id` | All 4 roles | — | `200` |
| `PUT` | `/products/:id` | `admin` | Product fields | `200` |
| `DELETE` | `/products/:id` | `admin` | Soft delete (`isActive=false`) | `200` |
| `POST` | `/orders` | `admin`, `sales` | `{ customerName, customerEmail, customerPhone?, items: [{ product, quantity }], notes? }` | `201` |
| `GET` | `/orders` | `admin`, `sales` (own), `viewer` | — | `200` |
| `GET` | `/orders/:id` | `admin`, `sales` (own), `viewer` | — | `200` |
| `PUT` | `/orders/:id/status` | `admin`, `sales` (own) | `{ status }` | `200` |
| `PUT` | `/stock/update` | `admin`, `warehouse` | `{ productId, quantityChanged, changeType, reason?, notes? }` | `200` |
| `GET` | `/stock/logs` | `admin`, `warehouse` | `productId?`, `changeType?` | `200` |
| `GET` | `/dashboard/admin` | All 4 roles | — | `200` |
| `POST` | `/ai/chat` | Authenticated | `{ message }` | `200` |

---

## 10. Database Schema & Indexes

```mermaid
erDiagram
    USER ||--o{ PRODUCT : creates_or_updates
    USER ||--o{ ORDER : creates_or_updates
    USER ||--o{ STOCK_LOG : performs
    PRODUCT ||--o{ STOCK_LOG : tracks
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : ordered_in
```

- **`User`**: `{ email: 1 }` (unique), `{ role: 1 }`
- **`Product`**: `{ sku: 1 }` (unique), `{ category: 1 }`, `{ stockQuantity: 1 }`
- **`Order`**: `{ orderNumber: 1 }` (unique), `{ status: 1 }`, `{ orderDate: -1 }`, `{ createdBy: 1 }`
- **`StockLog`**: `{ product: 1, createdAt: -1 }`, `{ performedBy: 1 }`, `{ changeType: 1 }`

---

## 11. Configuration & Deployment

- **Client (`client/.env.example`)**: Optional `VITE_API_URL` override; `client/src/config/env.js` auto-selects `http://localhost:3000/api/v1` during `vite dev` and `https://role-bases-backend.onrender.com/api/v1` during `vite build`.
- **Server (`server/.env.example`)**: `PORT`, `CLIENT_URL`, `CORS_ORIGINS`, `DB_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_SECRET`, `GEMINI_API_KEY`.
- **Netlify (`client/`)**: Base directory `client`, build `npm run build`, publish `dist`, `NODE_VERSION = "22"`, SPA redirects enabled.
- **Render (`server/`)**: Root directory `server`, build `npm install`, start `npm start`.

---

## 12. Remaining Roadmap

1. **Backend Security & Atomicity**: Rotate historical credentials, scope `/dashboard/admin` response by role, add MongoDB transactions in `createOrder`, add explicit field allowlists in `productService`, validate user creation inputs, and return `409` on duplicate signup emails.
2. **Refresh Token Flow**: Issue refresh tokens on login/signup and wire silent refresh.
3. **Automated Tests & CI**: Add unit/integration tests and update GitHub Actions CI for the `client/` + `server/` monorepo layout.
4. **Dependency Cleanup**: Uninstall unused legacy `primereact`, `primeicons`, `react-spinners`, and `dotenv` packages from `client/package.json`.
