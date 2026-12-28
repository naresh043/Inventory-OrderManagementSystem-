# StockPulse — Inventory & Order Management System

Full-stack Role-Based Inventory & Order Management System maintained in a single monorepo repository.

## Live Demo Credentials (Judges & Interviewers)

Click **Try Live Demo** on `/` or **Launch Live Demo** on `/login` — or sign in with:

| Email | Password | Default Role | Mode |
| --- | --- | --- | --- |
| `demo@stockpulse.app` | `Demo@2026` | `admin` | Isolated browser sandbox with instant **Admin / Sales / Warehouse / Viewer** switcher, Reset Data, and full simulated CRUD (never touches production DB). |

## Repository Structure

```text
.
├── client/          # React 19 + Vite 7 + Tailwind CSS v4 + Framer Motion + Recharts + Redux Toolkit frontend
├── server/          # Node.js + Express 5 + MongoDB (Mongoose 9) REST API backend
├── package.json     # Root helper scripts for client and server
└── .gitignore       # Shared ignore rules (including .env and node_modules)
```

## Roles

- **Admin**: Manage users, products, orders, and stock.
- **Sales**: Create and view orders, view products.
- **Warehouse**: View products, update stock levels, and view stock history.
- **Viewer**: Read-only access to products and orders.

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22+
- npm 10+
- MongoDB Atlas or local MongoDB instance

### 1. Install Dependencies

```bash
npm run install:all
```

Or separately:

```bash
cd client && npm install
cd ../server && npm install
```

### 2. Configure Environment Variables

Copy the example env files and fill in your values (real `.env` files are gitignored):

- `server/.env.example` -> `server/.env` (set `DB_URL`, `JWT_SECRET`, `GEMINI_API_KEY`, and your hosted frontend URL in `CLIENT_URL` / `CORS_ORIGINS`; local Vite origins are allowed automatically in `server/src/config/cors.js`).
- `client/.env.example` -> `client/.env` (optional: `client/src/config/env.js` automatically uses `http://localhost:3000/api/v1` in `npm run dev` and `https://role-bases-backend.onrender.com/api/v1` in `npm run build`; set `VITE_API_URL` only to override).

### 3. Run Locally

Start the backend API (default `http://localhost:3000`):

```bash
npm run dev:server
```

Start the frontend app (default `http://localhost:5173`):

```bash
npm run dev:client
```

### 4. Lint & Build

```bash
npm run lint:client
npm run build:client
npm run check:server
```

## Additional Documentation

- Product Requirements Document (PRD): [docs/PRD.md](docs/PRD.md)
- Project Status & Audit Report: [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md)
- Frontend details: [client/README.md](client/README.md)
- Backend details: [server/README.md](server/README.md)

## Deployment Notes

- **Netlify (`client/`)**: Set the site Base directory to `client`. `client/netlify.toml` handles build, publish (`dist`), and SPA redirects.
- **Render / Node host (`server/`)**: Set the Root directory to `server`, build command `npm install`, start command `npm start`. Configure all environment variables from `server/.env.example`.
