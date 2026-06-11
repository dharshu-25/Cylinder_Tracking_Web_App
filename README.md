# Cylinder Tracking System — Web Application (React)

Modern, RFID-driven LPG cylinder lifecycle management console.

## Tech stack
- **React 18** + **Vite** (fast dev/build)
- **React Router 6** (routing + protected routes)
- **Recharts** (dashboards & analytics)
- **Lucide React** (icons)
- Custom design system (`src/index.css`) — no UI framework bloat

## Quick start
```bash
cd web-app
npm install
npm run dev          # → http://localhost:5173
```
Login with **any** username/password (demo). Pick a role on the login screen.

Build for production:
```bash
npm run build        # outputs to dist/
npm run preview
```

## Screens
| Route | Screen |
|---|---|
| `/login` | Role-based login |
| `/` | Dashboard (KPIs + charts) |
| `/receipt` | Agency → Warehouse receipt (RFID + auto-fill) |
| `/distribution` | Warehouse → Outlet distribution |
| `/returns` | Outlet return + gas-balance accept/reject |
| `/cylinders` | Cylinder registry (search/filter) |
| `/rfid-lookup` | RFID scan → details + movement timeline |
| `/issues` | Damage / issue tracking |
| `/rfid-history` | RFID assignment & reuse history |
| `/reports` | Report catalog + analytics |
| `/masters/*` | Brand, Agency, Warehouse, Outlet, Users masters |

## Connecting to the backend
Screens currently use `src/data/mockData.js`. To go live, point
`src/api/client.js` at the API (`VITE_API_URL`) and replace the mock
imports in each page with `api.*` calls. The API contract already matches.

```bash
# .env
VITE_API_URL=http://localhost:4000/api
```

## Project structure
```
src/
  api/client.js          API client (mock → real swap point)
  components/             Layout, MasterTable, ui (Badge/Modal/StatCard…)
  context/AuthContext.jsx Auth + role state
  data/mockData.js        Demo data (mirrors DB schema)
  pages/                  All screens
  index.css               Design system
```
