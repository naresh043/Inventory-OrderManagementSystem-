# Product Requirements Document (PRD)

## Inventory & Order Management System

| Field | Value |
| --- | --- |
| **Product Name** | Role-Based Inventory & Order Management System |
| **Version** | 1.0.0 |
| **Last Updated** | 2026-12-28 |
| **Repository Type** | Single-repository monorepo (`client/` + `server/`) |
| **Frontend Stack** | React 19, Vite 7, Redux Toolkit (RTK Query + Slices), React Router 7, PrimeReact 10, Tailwind CSS 4, Axios |
| **Backend Stack** | Node.js, Express 5, MongoDB / Mongoose 9, JWT, bcryptjs, validator, Google Gemini REST API |
| **Deployment Targets** | Frontend: Netlify (`client/netlify.toml`) · Backend: Render / Node.js host (`server/`) |
| **Status** | MVP Implemented (Pre-production hardening pending — see [PROJECT_STATUS.md](PROJECT_STATUS.md)) |

---

## 1. Executive Summary

The **Inventory & Order Management System** is a full-stack web application that enables organizations to manage users, products, customer orders, and stock movements with strict **Role-Based Access Control (RBAC)** and **JWT authentication**.

Originally developed in separate frontend and backend repositories, the project is now unified inside a single monorepo with one root `.git` directory containing both `client/` and `server/`, plus shared orchestration scripts and documentation.

---

## 2. Problem Statement, Goals & Non-Goals

### Problem Statement
Small and mid-sized inventory teams often need distinct operational boundaries across administrators, sales executives, warehouse staff, and read-only observers. Without centralized stock tracking, audit logs, and RBAC enforcement, inventory counts drift from actual orders and unauthorized edits corrupt operational data.

### Goals
1. Provide secure JWT-based authentication and role-restricted access across both UI and API layers.
2. Enable centralized product catalog management with low-stock reorder thresholds.
3. Support end-to-end order creation that automatically validates availability, deducts stock, and records immutable audit logs.
4. Maintain a traceable stock movement history (`restock`, `sale`, `adjustment`, `damage`, `return`).
5. Deliver a role-adapted dashboard showing key metrics, recent orders, and low-stock alerts.
6. Provide a role-aware AI assistant API powered by Google Gemini (`gemini-2.5-flash`).

### Non-Goals (v1.0)
- Payment gateway processing, invoicing, or tax/shipping carrier integrations.
- Multi-tenant organization management or multi-warehouse location transfers.
- Real-time WebSocket push updates or email/SMS notification delivery.
- Automated purchase orders or supplier management.

---

## 3. User Roles & RBAC Matrix

Four roles exist in the system (`server/src/models/User.js`, `client/src/utils/constants.js`):

| Role | Identifier | Description |
| --- | --- | --- |
| **Admin** | `admin` | Full system access across users, products, orders, stock, and dashboard. |
| **Sales Executive** | `sales` | Creates and manages their own customer orders; views products and dashboard. |
| **Warehouse Staff** | `warehouse` | Updates inventory stock quantities and inspects stock history logs. |
| **Viewer** | `viewer` | Default signup role; read-only visibility into products, orders, and dashboard. |

### Permission Matrix (Current Codebase)

| Capability | API Endpoint | Backend Allowed Roles | Frontend Route / UI | Alignment Notes |
| --- | --- | --- | --- | --- |
| Public signup | `POST /api/v1/auth/signup` | Public (forced `viewer`) | No UI page yet | Backend-only |
| Login / logout / profile | `/api/v1/auth/*` | Public login; authenticated `/me`, `/logout` | `/login`, Account panel | Aligned |
| Refresh access token | `POST /api/v1/auth/refresh` | Valid refresh JWT | Not wired | Refresh tokens not yet issued |
| View dashboard data | `GET /api/v1/dashboard/admin` | `admin`, `sales`, `warehouse`, `viewer` | `/` (KPIs/tables filtered in UI) | Backend returns full payload to all roles |
| Create user | `POST /api/v1/users` | `admin` | `/users` | Aligned |
| List users | `GET /api/v1/users` | `admin` | `/users` | Note: `RolesList.jsx` text lists "View Users" for Viewer |
| Update user role | `PUT /api/v1/users/:id/role` | `admin` | `/users` | Aligned |
| Deactivate user (soft delete) | `DELETE /api/v1/users/:id` | `admin` | `/users` | Aligned |
| Create / edit / delete product | `POST/PUT/DELETE /api/v1/products` | `admin` | `/products` | Aligned |
| List / view products | `GET /api/v1/products`, `/:id` | All 4 roles | `/products` (menu omits `warehouse`) | Route allows all 4; sidebar omits `warehouse` |
| Create order | `POST /api/v1/orders` | `admin`, `sales` | `/orders` (`sales` only in UI) | UI restricts creation to `sales` |
| List / view orders | `GET /api/v1/orders`, `/:id` | `admin`, `sales` (own), `viewer` | `/orders` | Aligned |
| Update order status | `PUT /api/v1/orders/:id/status` | `admin`, `sales` (own) | No UI action yet | Backend-only |
| Update stock | `PUT /api/v1/stock/update` | `admin`, `warehouse` | `/stock` (`warehouse` only in UI) | UI restricts button to `warehouse` |
| View stock logs | `GET /api/v1/stock/logs` | `admin`, `warehouse` | `/stock` (History tab) | Aligned |
| Chat with AI assistant | `POST /api/v1/ai/chat` | All authenticated roles | No UI page yet | Backend-only |

---

## 4. System Architecture

```mermaid
flowchart LR
    User["User (Browser)"] --> SPA["React 19 + Vite SPA (client/)"]
    SPA -->|"REST + Bearer JWT"| API["Express 5 API (server/src/app.js)"]
    API --> MW["Auth & RBAC Middlewares"]
    MW --> Ctrl["Controllers & Services"]
    Ctrl --> DB[("MongoDB (Mongoose 9)")]
    Ctrl --> Gemini["Google Gemini API (gemini-2.5-flash)"]
```

### Design Principles
- **Frontend**: Modular feature-based components, protected routes via `PrivateRoute`, PrimeReact UI primitives styled with Tailwind CSS v4, and global state via Redux Toolkit (RTK Query `apiSlice` + legacy Axios slices).
- **Backend**: Layered architecture — `routes` → `middlewares` → `controllers` → `services` → `models` — with centralized JSON response formatting (`server/src/utils/response.js`).
- **Soft Deletes**: Users and products are deactivated via `isActive: false` rather than hard-deleted, preserving audit integrity for orders and stock logs.

---

## 5. Repository & Folder Structure

```text
Inventory-OrderManagementSystem-/
├── .git/                             # Single root Git repository
├── .gitignore                        # Shared ignore rules (node_modules, dist, .env)
├── package.json                      # Root orchestration scripts for client & server
├── README.md                         # Top-level monorepo overview & quickstart
├── docs/
│   ├── PRD.md                        # This document
│   └── PROJECT_STATUS.md             # Live status, audit findings, and backlog
├── client/
│   ├── .env                          # Local frontend env (gitignored)
│   ├── .env.example                  # Frontend env template
│   ├── .gitignore
│   ├── eslint.config.js              # ESLint 9 flat config (React Hooks v7 + Refresh)
│   ├── index.html                    # Vite HTML entry
│   ├── netlify.toml                  # Netlify build & SPA redirect config (Node 22)
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   ├── vite.config.js                # Vite + React + Tailwind v4 plugin config
│   ├── public/
│   │   ├── Logoo.png                 # App logo & favicon
│   │   └── vite.svg
│   └── src/
│       ├── main.jsx                  # App bootstrap (Redux Provider + AuthProvider)
│       ├── App.jsx                   # Root component rendering AppRoutes
│       ├── App.css                   # Layout & PrimeReact table/dialog overrides
│       ├── index.css                 # Tailwind CSS v4 entry & tab overrides
│       ├── api/
│       │   ├── axiosConfig.js        # Axios instance with Bearer JWT & 401 redirect
│       │   ├── productApi.js         # Axios product API helpers (unused by UI)
│       │   └── usersApi.js           # Axios user API helpers (used by userSlice)
│       ├── config/
│       │   └── env.js                # Auto-selects local vs cloud API URL (env-overridable)
│       ├── assets/
│       │   ├── react.svg
│       │   └── styles/global.css     # Base margin/padding reset
│       ├── components/
│       │   ├── auth/PrivateRoute.jsx # Auth & role route guard
│       │   ├── common/
│       │   │   ├── AccountSidebar.jsx
│       │   │   ├── GlobalLoader.jsx
│       │   │   └── Sidebar.jsx
│       │   ├── dashboard/
│       │   │   ├── DashboardCard.jsx # Reusable card (currently unused)
│       │   │   └── KpiCard.jsx
│       │   ├── orders/OrderForm.jsx
│       │   ├── products/
│       │   │   ├── ProductCard.jsx   # Reusable card (currently unused)
│       │   │   ├── ProductDetails.jsx
│       │   │   ├── ProductForm.jsx
│       │   │   └── ProductList.jsx
│       │   ├── stocks/
│       │   │   ├── CurrentStockTable.jsx
│       │   │   ├── StockHistoryTable.jsx
│       │   │   └── UpdateStockModal.jsx
│       │   └── users/
│       │       ├── RolesList.jsx
│       │       ├── UserDetails.jsx
│       │       ├── UserForm.jsx
│       │       └── UserList.jsx
│       ├── context/
│       │   ├── AuthContext.jsx       # AuthProvider (lazy localStorage hydration)
│       │   └── authContextValue.js   # AuthContext instance (Fast Refresh safe)
│       ├── hooks/useAuth.js          # Convenience hook for AuthContext
│       ├── layout/MainLayout.jsx     # Header, Sidebar, Outlet, AccountSidebar
│       ├── pages/
│       │   ├── AccessDenied.jsx      # /access-denied page
│       │   ├── Login.jsx             # /login page
│       │   ├── NotFound.jsx          # * 404 fallback page
│       │   ├── dashboard/Dashboard.jsx
│       │   ├── orders/OrdersPage.jsx
│       │   ├── products/ProductsPage.jsx
│       │   ├── stocks/StocksPage.jsx
│       │   └── users/UserPage.jsx
│       ├── routes/
│       │   ├── index.jsx             # React Router route definitions
│       │   └── roleRoutes.js         # Sidebar menu items per role
│       ├── store/
│       │   ├── store.js              # Redux store configuration
│       │   └── slices/
│       │       ├── apiSlice.js       # RTK Query slice with Bearer JWT & 401 handler
│       │       ├── productSlice.js   # Async thunk slice (currently unused by UI)
│       │       └── userSlice.js      # Async thunk slice for Users CRUD
│       ├── styles/Login.css          # PrimeReact Password field styling
│       └── utils/
│           ├── constants.js          # ROLES enum
│           ├── roleDashboardMap.js   # Role-to-dashboard component mapping
│           └── validators.js         # Product form validation
└── server/
    ├── .env                          # Local backend env (gitignored)
    ├── .env.example                  # Backend env template
    ├── package.json
    ├── package-lock.json
    ├── README.md
    └── src/
        ├── app.js                    # Express app, CORS, routes, 404 & error handlers
        ├── server.js                 # Loads env, connects MongoDB, starts HTTP server
        ├── testGeminiModels.js       # Utility script to list Gemini models
        ├── config/
        │   ├── cors.js               # Local + cloud CORS origin allowlist
        │   └── db.js                 # Mongoose connection via process.env.DB_URL
        ├── controllers/
        │   ├── aiController.js
        │   ├── authController.js
        │   ├── dashboardController.js
        │   ├── orderController.js
        │   ├── productController.js
        │   ├── stockController.js
        │   └── userController.js
        ├── middlewares/
        │   ├── authMiddleware.js
        │   ├── rbacMiddleware.js
        │   └── refreshAuthMiddleware.js
        ├── models/
        │   ├── Order.js
        │   ├── Product.js
        │   ├── StockLog.js
        │   └── User.js
        ├── routes/
        │   ├── aiRoutes.js
        │   ├── authRoutes.js
        │   ├── dashboardRoutes.js
        │   ├── orderRoutes.js
        │   ├── productRoutes.js
        │   ├── stockRoutes.js
        │   └── userRoutes.js
        ├── services/
        │   ├── authService.js
        │   ├── dashboardService.js
        │   ├── geminiService.js
        │   ├── productService.js
        │   └── stockService.js
        └── utils/response.js         # Standard successResponse / errorResponse / ERROR_CODES
```

---

## 6. Functional Requirements

### FR-1: Authentication & Session Management
- **FR-1.1**: Users log in with email and password (`POST /api/v1/auth/login`). Passwords are verified with `bcryptjs`. Inactive users cannot log in.
- **FR-1.2**: Public signup (`POST /api/v1/auth/signup`) requires name, email, and password (min 6 characters) and always assigns the least-privileged role (`viewer`) to prevent privilege escalation.
- **FR-1.3**: Successful authentication returns a signed JWT (`id`, `role`) with expiry controlled by `JWT_EXPIRES_IN` (default `1d`) and basic user info.
- **FR-1.4**: Protected API requests verify `Authorization: Bearer <token>` and confirm the user still exists and has `isActive: true`.
- **FR-1.5**: On HTTP `401`, both `axiosConfig.js` and `apiSlice.js` clear `token` and `user` from `localStorage` and redirect to `/login`.
- **FR-1.6**: Logout clears local auth state and calls no server-side revocation (stateless JWT).
- **FR-1.7**: Authenticated users can retrieve their profile via `GET /api/v1/auth/me`.
- **FR-1.8**: `POST /api/v1/auth/refresh` exists to issue a new access token from a refresh token signed with `JWT_REFRESH_SECRET` *(note: login/signup do not yet issue refresh tokens)*.

### FR-2: Role-Based Dashboard
- **FR-2.1**: Route `/` loads the dashboard for any authenticated user.
- **FR-2.2**: Displays KPIs conditionally by role:
  - `admin`: Total Users, Total Products, Total Orders, Low Stock count.
  - `sales`: Total Orders.
  - `warehouse`: Low Stock count.
  - `viewer`: Total Orders, Low Stock count.
- **FR-2.3**: Displays Recent Orders table (up to 4 latest orders) for `admin`, `sales`, `viewer`.
- **FR-2.4**: Displays Low Stock Products table (up to 5 active products where `stockQuantity < reorderLevel`, sorted ascending) for `admin`, `warehouse`, `viewer`.
- **FR-2.5**: `lowStockCount` reflects the true total count of low-stock active products via `Product.countDocuments`.

### FR-3: User & Role Management (Admin Only)
- **FR-3.1**: Admins can create users with name, email, password, and role (`admin`, `sales`, `warehouse`, `viewer`).
- **FR-3.2**: Admins can view a paginated, searchable, role-filterable list of active users excluding themselves.
- **FR-3.3**: Admins can view user details, update a user's role, and soft-delete (deactivate) a user.
- **FR-3.4**: A Roles tab displays summary cards and permission descriptions for all four roles.

### FR-4: Product Management
- **FR-4.1**: All roles can retrieve active products (paginated API: `page`, `limit`) and individual product details by ID.
- **FR-4.2**: Admins can create products (UI generates SKU as `SKU-<timestamp>`), edit product fields (name, price, stock quantity, category), and soft-delete products.
- **FR-4.3**: Product list displays SKU, name, category, color-coded quantity badges (danger at `0`, warning at `<= reorderLevel`, success otherwise), and global client-side search.

### FR-5: Order Management
- **FR-5.1**: Sales and Admin users can create orders containing customer name, customer email, optional phone/notes, and one or more line items (`product`, `quantity`).
- **FR-5.2**: Order creation validates each product is active and has sufficient stock, calculates subtotals and `totalAmount` server-side from authoritative DB prices, generates `ORD-<timestamp>`, creates the order, and decrements stock with `changeType: "sale"` and `relatedOrder` audit logs.
- **FR-5.3**: If stock decrement fails during order creation, the created order document is rolled back (`Order.findByIdAndDelete`).
- **FR-5.4**: Order statuses follow the lifecycle enum: `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`.
- **FR-5.5**: Sales users can only list, view, and update status for orders where `createdBy` matches their user ID. Admin sees all orders and updates any order. Viewer has read-only access to all orders.

### FR-6: Stock Management & Audit Trail
- **FR-6.1**: Admin and Warehouse users can adjust stock (`PUT /api/v1/stock/update`) with `productId`, non-zero numeric `quantityChanged` (`+` to increase, `-` to decrease), `changeType` (`restock`, `sale`, `adjustment`, `damage`, `return`), and optional `reason`, `notes`, `relatedOrder`.
- **FR-6.2**: Negative resulting stock is rejected (`"Stock cannot be negative"`).
- **FR-6.3**: Every stock change creates an immutable `StockLog` entry recording `quantityBefore`, `quantityChanged`, `quantityAfter`, `performedBy`, and timestamps.
- **FR-6.4**: Admin and Warehouse users can query stock logs filtered optionally by `productId` and `changeType`, sorted newest first.

### FR-7: AI Assistant (Backend API)
- **FR-7.1**: Authenticated users can send `{ message }` to `POST /api/v1/ai/chat`.
- **FR-7.2**: The server attaches the caller's JWT role (`req.user.role`) into the prompt sent to Gemini `gemini-2.5-flash` instructing it to keep answers short and strictly respect role boundaries.
- **FR-7.3**: Validates `GEMINI_API_KEY` presence and guards against unexpected response payloads.

### FR-8: Navigation, Feedback & Error Handling
- **FR-8.1**: Unauthorized role navigation redirects to `/access-denied`.
- **FR-8.2**: Unknown frontend paths render a 404 page (`/pages/NotFound.jsx`).
- **FR-8.3**: Unknown backend routes and malformed JSON payloads return standardized JSON `errorResponse` envelopes instead of HTML error pages.
- **FR-8.4**: Toast notifications communicate success, validation warnings, and failure messages across login, logout, user, product, order, and stock workflows.

---

## 7. API Specification (`/api/v1`)

### Standard Response Envelopes (`server/src/utils/response.js`)

**Success:**
```json
{
  "success": true,
  "message": "Operation succeeded",
  "data": {},
  "pagination": { "total": 10, "page": 1, "limit": 5, "totalPages": 2 }
}
```
*(Note: `pagination` is included only on paginated list endpoints.)*

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "error": { "code": "VALIDATION_ERROR", "details": null }
}
```
Defined `ERROR_CODES`: `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `INTERNAL_ERROR`.

### Endpoint Catalog

| Method | Path | Auth / Roles | Request Body / Query | Success Status |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/signup` | Public | `{ name, email, password }` (min 6 chars; role forced `viewer`) | `201` |
| `POST` | `/auth/login` | Public | `{ email, password }` | `200` |
| `GET` | `/auth/me` | Authenticated | — | `200` |
| `POST` | `/auth/logout` | Authenticated | — | `200` |
| `POST` | `/auth/refresh` | Refresh JWT (`JWT_REFRESH_SECRET`) | Header `Authorization: Bearer <refreshToken>` | `200` |
| `POST` | `/users` | `admin` | `{ name, email, password, role? }` | `201` |
| `GET` | `/users` | `admin` | Query: `role`, `search`, `page=1`, `limit=5` | `200` (paginated) |
| `PUT` | `/users/:id/role` | `admin` | `{ role }` | `200` |
| `DELETE` | `/users/:id` | `admin` | — (soft delete: `isActive=false`) | `200` |
| `POST` | `/products` | `admin` | `{ name, sku, price, stockQuantity?, reorderLevel?, category?, description?, imageUrl? }` | `201` |
| `GET` | `/products` | All 4 roles | Query: `page=1`, `limit=10` | `200` (paginated) |
| `GET` | `/products/:id` | All 4 roles | — | `200` |
| `PUT` | `/products/:id` | `admin` | Product fields to update | `200` |
| `DELETE` | `/products/:id` | `admin` | — (soft delete: `isActive=false`) | `200` |
| `POST` | `/orders` | `admin`, `sales` | `{ customerName, customerEmail, customerPhone?, items: [{ product, quantity }], notes? }` | `201` |
| `GET` | `/orders` | `admin`, `sales` (own), `viewer` | — | `200` |
| `GET` | `/orders/:id` | `admin`, `sales` (own), `viewer` | — | `200` |
| `PUT` | `/orders/:id/status` | `admin`, `sales` (own) | `{ status }` | `200` |
| `PUT` | `/stock/update` | `admin`, `warehouse` | `{ productId, quantityChanged, changeType, reason?, notes?, relatedOrder? }` | `200` |
| `GET` | `/stock/logs` | `admin`, `warehouse` | Query: `productId?`, `changeType?` | `200` |
| `GET` | `/dashboard/admin` | All 4 roles | — | `200` |
| `POST` | `/ai/chat` | Authenticated | `{ message }` | `200` |

---

## 8. Database Schema & Indexes

```mermaid
erDiagram
    USER ||--o{ PRODUCT : creates_or_updates
    USER ||--o{ ORDER : creates_or_updates
    USER ||--o{ STOCK_LOG : performs
    PRODUCT ||--o{ STOCK_LOG : tracks
    ORDER ||--o{ STOCK_LOG : triggers
    PRODUCT ||--o{ ORDER_ITEM : ordered_in
    ORDER ||--|{ ORDER_ITEM : contains

    USER {
        ObjectId _id
        string name
        string email UK
        string password "select:false"
        string role "admin|sales|warehouse|viewer"
        boolean isActive
        date lastLogin
    }
    PRODUCT {
        ObjectId _id
        string name
        string description
        string sku UK
        string category
        number price
        number stockQuantity
        number reorderLevel
        string imageUrl
        boolean isActive
    }
    ORDER {
        ObjectId _id
        string orderNumber UK
        string customerName
        string customerEmail
        string customerPhone
        number totalAmount
        string status
        date orderDate
        date deliveryDate
        string notes
    }
    ORDER_ITEM {
        ObjectId product FK
        string productName
        number quantity
        number priceAtOrder
        number subtotal
    }
    STOCK_LOG {
        ObjectId _id
        ObjectId product FK
        string productName
        string changeType
        number quantityBefore
        number quantityChanged
        number quantityAfter
        string reason
        ObjectId relatedOrder FK
        ObjectId performedBy FK
        string notes
    }
```

### Indexes
- **`User`**: `{ email: 1 }` (unique), `{ role: 1 }`
- **`Product`**: `{ sku: 1 }` (unique), `{ category: 1 }`, `{ stockQuantity: 1 }`
- **`Order`**: `{ orderNumber: 1 }` (unique), `{ status: 1 }`, `{ orderDate: -1 }`, `{ createdBy: 1 }`
- **`StockLog`**: `{ product: 1, createdAt: -1 }`, `{ performedBy: 1 }`, `{ changeType: 1 }`

---

## 9. Frontend Architecture

| Route | Component | Allowed Roles | Description |
| --- | --- | --- | --- |
| `/login` | `Login` | Public | Email/password login form with Toast feedback |
| `/access-denied` | `AccessDenied` | Public | Role restriction error screen |
| `/` | `Dashboard` | All authenticated | Role-filtered KPIs, Recent Orders, Low Stock |
| `/users` | `UsersPage` | `admin` | Tabbed Users CRUD table and Roles overview |
| `/products` | `ProductsPage` | `admin`, `sales`, `viewer`, `warehouse` | Products table, search, create/edit/view/delete |
| `/orders` | `OrdersPage` | `admin`, `sales`, `viewer` | Orders table, search, order creation dialog |
| `/stock` | `StocksPage` | `admin`, `warehouse` | Current Stock tab & Stock History tab + update modal |
| `*` | `NotFound` | Public | 404 fallback page |

### State Management
- **Auth state**: `AuthContext` (`client/src/context/AuthContext.jsx` + `authContextValue.js`) hydrated synchronously from `localStorage`.
- **RTK Query (`apiSlice.js`)**: Handles Dashboard, Products, Orders, Stock, Stock Logs, and User creation.
- **Redux Thunks (`userSlice.js`, `productSlice.js`) + Axios (`axiosConfig.js`)**: `userSlice` drives Users fetch/role update/delete; `productSlice` and `productApi.js` remain unused by the current UI.

---

## 10. Non-Functional Requirements

- **Security**:
  - Passwords hashed with `bcryptjs` (salt rounds: `10`) and hidden by default (`select: false`).
  - Secrets stored strictly in environment variables (never committed or hardcoded).
  - Role enforcement executed server-side via `rbacMiddleware` regardless of UI hiding.
  - Public signup locked to `viewer` role.
  - Sales users restricted to reading and updating only their own orders.
- **Reliability**:
  - Server awaits MongoDB connection before binding `PORT`.
  - Graceful JSON error responses for 404 and malformed payloads.
  - Stock updates enforce numeric non-zero deltas and non-negative inventory bounds.
- **Performance**:
  - Indexed MongoDB queries across `User`, `Product`, `Order`, and `StockLog`.
  - `Product` pagination queries use `.lean()` and parallel `Promise.all` counting.
- **Maintainability**:
  - Single root `.git` repository with isolated `client/` (ESM) and `server/` (CommonJS) packages.
  - ESLint 9 flat config enforced with zero errors and zero warnings.
- **Compatibility**:
  - Node.js `20.19+` or `22+` (Netlify configured to `NODE_VERSION = "22"` for Vite 7).

---

## 11. Configuration & Deployment

### Environment Variables

**Client (`client/.env.example`)**

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:3000/api/v1` or `https://role-bases-backend.onrender.com/api/v1` | Optional override; `client/src/config/env.js` auto-selects local in `vite dev` and cloud in `vite build` |

**Server (`server/.env.example`)**

| Variable | Example | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port |
| `CLIENT_URL` | `https://your-frontend-site.netlify.app` | Single hosted frontend URL added to CORS allowlist |
| `CORS_ORIGINS` | `http://localhost:5173,https://your-frontend-site.netlify.app` | Comma-separated hosted/custom CORS origins (local Vite dev/preview origins are allowed by default in `server/src/config/cors.js`) |
| `DB_URL` | `mongodb+srv://...` | MongoDB connection string (required) |
| `JWT_SECRET` | strong random string | Access token signing secret (required) |
| `JWT_EXPIRES_IN` | `1d` | Access token TTL |
| `JWT_REFRESH_SECRET` | strong random string | Refresh token signing secret (for `/auth/refresh`) |
| `GEMINI_API_KEY` | Google AI Studio key | Required for `POST /api/v1/ai/chat` |

### Deployment Configuration
- **Netlify (`client/`)**: Base directory `client`, build command `npm run build`, publish directory `dist`, `NODE_VERSION = "22"`, SPA redirect `/* → /index.html` (`200`).
- **Render / Node host (`server/`)**: Root directory `server`, build command `npm install`, start command `npm start` (`node src/server.js`), all env vars configured in host dashboard.

---

## 12. Future Roadmap

1. **Security & Data Scoping**: Rotate exposed secrets, restrict `/dashboard` payload per role, add explicit field allowlists in `productService`/`orderController`, and add password/email validation in `userController`.
2. **Full Server-Side Pagination & Caching**: Wire PrimeReact `lazy` pagination to backend `page`/`limit`/`total` for Users and Products, and split RTK Query `tagTypes` per domain (`Users`, `Products`, `Orders`, `Stock`, `Dashboard`).
3. **Order Lifecycle & Atomicity**: Use MongoDB transactions (or atomic conditional `$gte` updates) in `createOrder`, validate duplicate line items, add `customerPhone`/`notes` inputs, and build order status update controls in the UI.
4. **Refresh Token Flow**: Issue refresh tokens on login/signup, store securely (preferably `HttpOnly` cookies), and wire silent token refresh in `apiSlice` and `axiosConfig`.
5. **AI Assistant UI**: Build a role-aware chat drawer/page wired to `POST /api/v1/ai/chat`.
6. **Testing & CI**: Add automated unit/integration tests for backend services and frontend components; update GitHub Actions CI for the `client/` + `server/` monorepo layout.
