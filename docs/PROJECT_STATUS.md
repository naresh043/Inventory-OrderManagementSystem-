# Project Status Report

| Field | Value |
| --- | --- |
| **Project** | Inventory & Order Management System |
| **Last Updated** | 2026-12-28 |
| **Repository Layout** | Unified monorepo (`client/` + `server/`) with single root `.git` |
| **Overall Status** | **MVP Working — Pre-Production Hardening Recommended** |
| **Client Lint** | Passing (0 errors, 0 warnings) |
| **Client Build** | Passing (`vite build` succeeded) |
| **Server Syntax & Route Smoke Tests** | Passing (live MongoDB/Gemini calls not runnable in offline sandbox) |

---

## 1. Completed Milestones

### Monorepo & Git Consolidation
- [x] Removed nested `server/.git` and `server/.gitignore` so `server/` contains zero Git metadata files; root `.git` and root `.gitignore` manage the entire monorepo.
- [x] Configured flexible local/cloud API URLs (`client/src/config/env.js`) and local/cloud CORS allowlist (`server/src/config/cors.js`, configurable via `CLIENT_URL` and `CORS_ORIGINS`).
- [x] Confirmed all 59 moved `client/` files matched root `HEAD` (`10c4c76`) byte-for-byte prior to edits.
- [x] Added root [package.json](../package.json), [README.md](../README.md), and [.gitignore](../.gitignore).
- [x] Added `.env.example` templates and `.gitignore` secret protection in both `client/` and `server/`.
- [x] Verified `git check-ignore` ignores `client/.env`, `server/.env`, `client/node_modules`, `server/node_modules`, and `client/dist`.

### Client Restructuring, Cleanup & Bug Fixes
- [x] Renamed `src/sytles/` → `src/styles/`, `apiSclice.js` → `apiSlice.js`, `GlobelLoader.jsx` → `GlobalLoader.jsx` and updated all imports.
- [x] Removed unused broken duplicate `client/src/components/Login.jsx` and stub `client/src/pages/dashboard/Home.jsx`.
- [x] Fixed `client/package.json` invalid name, `client/netlify.toml` (`NODE_VERSION = "22"` for Vite 7), `client/index.html` favicon path/MIME type, and Tailwind v4 CSS directives.
- [x] Fixed `client/src/styles/Login.css` broken password width (`130%`) and eye icon positioning (`-4.75rem`).
- [x] Replaced hardcoded Render API URL in `apiSlice.js` with `import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1"`.
- [x] Added HTTP `401` auto-logout redirect handler (`baseQueryWithReauth`) to `apiSlice.js` (matching `axiosConfig.js`).
- [x] Fixed `MainLayout.jsx` logo asset reference (`/Logoo.png`) and unused imports/state.
- [x] Added `/access-denied` (`AccessDenied.jsx`) and `*` 404 (`NotFound.jsx`) routes; aligned `/stock` route roles and `StocksPage.jsx` History tab to `["admin", "warehouse"]`.
- [x] Restricted product edit button in `ProductList.jsx` to `admin` (matching backend RBAC).
- [x] Fixed `ProductCard.jsx` (`stock` → `stockQuantity`), `UpdateStockModal.jsx` (duplicate `<Toast>`/`useRef` + non-zero validation), `OrderForm.jsx` (required field + positive quantity validation), order status badge mappings, and error toast messages.
- [x] Resolved all 7 React 19 ESLint errors (`authContextValue.js`, lazy `AuthContext` state, `useMemo` table filters, `UserForm` key/state cleanup, `exhaustive-deps`).

### Server Restructuring, Security & Bug Fixes
- [x] Moved hardcoded MongoDB URI out of `server/src/config/db.js` into local gitignored `server/.env` (`DB_URL`); `db.js` now fails fast if `DB_URL` is unset.
- [x] Updated `server/src/server.js` to load `dotenv`, use `process.env.PORT || 3000`, and await `connectDB()` before listening.
- [x] Updated `server/package.json` (`main: "src/server.js"`, `start: "node src/server.js"`, `dev: "nodemon src/server.js"`).
- [x] Renamed `orderRoute.js` → `orderRoutes.js` and updated `server/src/app.js`.
- [x] Added JSON 404 handler and global JSON error handler in `server/src/app.js` (previously returned Express HTML error pages).
- [x] Blocked signup privilege escalation (`authController.js` / `authService.js` force `role: "viewer"`).
- [x] Added `sales` ownership check and null-safe `createdBy` guards in `orderController.js`.
- [x] Fixed `userController.js` pagination bug (now excludes logged-in user in MongoDB query before `countDocuments`/`skip`/`limit`).
- [x] Fixed `dashboardService.js` `lowStockCount` (uses `countDocuments` instead of capped `.limit(5)` array length).
- [x] Fixed `stockService.js` numeric coercion and non-zero validation (prevents string concatenation bug like `10 + "5" === "105"`).
- [x] Hardened `geminiService.js` (`GEMINI_API_KEY` check + null-safe candidate parsing) and `refreshAuthMiddleware.js` (`JWT_REFRESH_SECRET` check).
- [x] Exported `ERROR_CODES` from `server/src/utils/response.js`.

---

## 2. Module & Feature Status Matrix

| Module | Backend | Frontend | Status | Notes |
| --- | --- | --- | --- | --- |
| **Auth (Login / Logout / Me)** | Complete | Complete | **Ready** | Stateless JWT; `401` auto-logout works in both Axios and RTK Query |
| **Auth (Public Signup)** | Complete | Not Built | **Partial** | Forced `viewer` role; error message currently returns generic `"Signup failed"` |
| **Auth (Refresh Token)** | Partial | Not Built | **Incomplete** | `/auth/refresh` exists, but login/signup do not issue refresh tokens and `JWT_REFRESH_SECRET` is unset in local `server/.env` |
| **Dashboard** | Complete | Complete | **Needs Scoping** | `/dashboard/admin` returns full stats/orders to all 4 roles; UI filters display client-side |
| **Users & Roles Management** | Complete | Complete | **Partial** | Backend paginates (`limit=5`); UI does not pass `page`/`limit` and `RolesList.jsx` inaccurately lists "View Users" for Viewer |
| **Products Catalog** | Complete | Complete | **Partial** | Backend paginates (`limit=10`); UI does not pass `page`/`limit`; `updateProduct` uses `Object.assign` |
| **Orders Management** | Complete | Partial | **Partial** | Create/list works; UI lacks status update controls and `customerPhone`/`notes` inputs; backend lacks DB transaction for concurrent/duplicate items |
| **Stock & Audit Logs** | Complete | Complete | **Ready** | Non-zero numeric validation & non-negative guard active; UI allows stock update for `warehouse` only (backend allows `admin` + `warehouse`) |
| **AI Chat Assistant** | Complete | Not Built | **Backend Only** | `POST /api/v1/ai/chat` implemented via Gemini `gemini-2.5-flash`; no chat UI yet |
| **Error Pages (403 / 404)** | JSON 404/err | Complete | **Ready** | `/access-denied` and `*` pages created; backend returns JSON errors |
| **Monorepo Docs & Config** | Updated | Updated | **Ready** | `README.md`, `docs/PRD.md`, `docs/PROJECT_STATUS.md`, `.env.example` created |
| **GitHub Actions CI** | Outdated | Outdated | **Action Needed** | Remote branch `origin/ci/add-github-actions-ci` (`2a3921d`) still runs `npm ci` at root |
| **Automated Tests** | None | None | **Not Started** | `server/package.json` `test` script is a placeholder |

---

## 3. Verification & Runtime Test Results (2026-12-28)

| Check | Command / Scope | Result |
| --- | --- | --- |
| **Client dependencies** | `npm --prefix client ci` | Passed (219 packages; npm v11 `allowScripts` notice for `esbuild@0.27.2`) |
| **Server dependencies** | `npm --prefix server ci` | Passed (127 packages) |
| **Client ESLint** | `npm --prefix client run lint` | Passed (**0 errors, 0 warnings**) |
| **Client production build** | `npm --prefix client run build` | Passed (`dist/` built in 3.72s; bundle >500 kB chunk warning) |
| **Client Vite preview probe** | Served `dist/` and requested `/`, `/login`, `/Logoo.png` | Passed (`200 OK` HTML for SPA routes, `200 OK image/png` 135,880 bytes for `/Logoo.png`) |
| **Server syntax check** | `node --check` on all `server/src/**/*.js` | Passed (**0 failures**) |
| **Server module load** | `require('./server/src/app')` | Passed (Express app loaded cleanly) |
| **Server HTTP smoke tests** | Probed all 11 route groups + unknown route + malformed JSON on ephemeral port | Passed (after fix: `401` on protected routes, `400` on invalid login/signup, `404` JSON on unknown route, `400` JSON on malformed payload) |
| **Git ignore verification** | `git check-ignore -v` on `.env`, `node_modules`, `dist` | Passed (all properly ignored) |
| **Nested `.git` check** | Recursive search for `.git` directories | Passed (only root `.git` found) |

> **What could not be tested in the offline sandbox:** Live MongoDB Atlas connections, authenticated end-to-end CRUD flows with real DB records, and live Google Gemini API calls require outbound network access. Run `npm run dev:server` and `npm run dev:client` locally (with `client/.env` pointing to `http://localhost:3000/api/v1`) to verify end-to-end database flows.

---

## 4. Open Issues, Risks & Backlog

### P0 — Critical (Do Before / Right After Push)
1. **Rotate exposed credentials**: `server/.env` (`JWT_SECRET`, `GEMINI_API_KEY`) was previously committed in `role-bases-backend`, root `.env` was previously committed in this repo, and the MongoDB Atlas URI was previously hardcoded in `server/src/config/db.js`. Rotate all three credentials and update local/hosted env vars.
2. **Reconcile root Git branch with `origin/main`**: Local `main` (`10c4c76`) is behind `origin/main` (`3f62de9`, which adds `LICENSE`, `.env.example`, `.gitignore`, and removes `.env`). Reconcile cleanly before pushing so you don't hit a fast-forward conflict.
3. **Set your hosted frontend URL for CORS**: Local Vite origins (`localhost:5173`, `127.0.0.1:5173`, `localhost:4173`, `127.0.0.1:4173`) are allowed by default in `server/src/config/cors.js`. Add your deployed Netlify/frontend URL to `CLIENT_URL` or `CORS_ORIGINS` in Render (and local `server/.env` if testing from a hosted origin). `client/src/config/env.js` now automatically targets `http://localhost:3000/api/v1` during `npm run dev` and `https://role-bases-backend.onrender.com/api/v1` during `npm run build` unless overridden by `VITE_API_URL`.

### P1 — High (Functional & Security Improvements)
4. **Server/client pagination mismatch**: `GET /api/v1/products` defaults to `limit=10` and `GET /api/v1/users` defaults to `limit=5`, while `ProductList`, `CurrentStockTable`, `OrderForm`, and `UserList` never send `page`/`limit` and paginate client-side. Extra records beyond page 1 are silently omitted until lazy server-side pagination is wired.
5. **Dashboard data scoping**: `GET /api/v1/dashboard/admin` allows all 4 roles and returns `totalUsers`, `totalProducts`, `totalOrders`, `recentOrders`, and `lowStockProducts` to every caller regardless of role.
6. **Order creation atomicity**: `createOrder` checks stock and decrements sequentially outside a MongoDB transaction; concurrent requests or duplicate product IDs in the same `items` array can oversell stock.
7. **Mass-assignment & validation hardening**:
   - `productService.js` (`createProduct`/`updateProduct`) spreads/assigns raw `req.body` — add explicit field allowlists.
   - `userController.js` (`createUser`) lacks password min-length check (min 6) and returns raw `error.message`.
   - `orderController.js` (`createOrder`) should explicitly validate positive integer quantities up front.
8. **Refresh token flow**: Issue refresh tokens on login/signup, configure `JWT_REFRESH_SECRET` in `server/.env` and hosting, and standardize `/auth/refresh` error responses to use `errorResponse`.
9. **CI workflow update**: Update `origin/ci/add-github-actions-ci` (`.github/workflows/ci.yml`) to run `npm ci`, `npm run lint`, and `npm run build` in `client/` and syntax checks in `server/`.

### P2 — Medium / Low (Cleanup & Enhancements)
10. **RTK Query cache tags**: `apiSlice.js` tags every GET endpoint as `"Users"` and skips `invalidatesTags` on `updateApi`/`deleteApi`. Split tags into `Users`, `Products`, `Orders`, `Stock`, `Dashboard`.
11. **Frontend/backend RBAC UI alignment**: Decide whether `admin` should also see "Add Order" and "Update Stock" buttons in the UI (currently backend allows `admin`, UI restricts to `sales` / `warehouse`), whether `warehouse` should see a Products link in `roleRoutes.js`, and remove `"View Users"` from Viewer in `RolesList.jsx`.
12. **Order features**: Add `customerPhone`/`notes` inputs in `OrderForm.jsx` and order status update UI in `OrdersPage.jsx`.
13. **Error UX polish**: Add toast error handling for failed user deletion in `UserList.jsx`, and return a specific conflict message (409) in `authController.js` `signup` when email already exists.
14. **Unused code & deps**: Remove or adopt unused `client/src/api/productApi.js`, `client/src/store/slices/productSlice.js`, `DashboardCard.jsx`, `ProductCard.jsx`, and unused `dotenv` dependency in `client/package.json` (syncing `client/package-lock.json` name metadata at the same time).
15. **Bundle size & testing**: Add lazy route code-splitting (`React.lazy`) to resolve Vite's >500 kB chunk warning; add unit/integration tests for server services and client components.

---

## 5. Pre-Push GitHub Checklist

- [ ] Review `git status` and confirm **no `.env` or `node_modules/`** files are staged.
- [ ] Reconcile local `main` with `origin/main` (`3f62de9`, includes `LICENSE`).
- [ ] Verify Netlify site **Base directory** is set to `client` and Render **Root directory** is set to `server` with `DB_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `GEMINI_API_KEY` configured.
- [ ] Rotate MongoDB password, `JWT_SECRET`, and `GEMINI_API_KEY`.
- [ ] Commit and push the monorepo changes, then update the GitHub Actions CI branch.
