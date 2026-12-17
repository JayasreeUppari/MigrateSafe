# MigrateSafe Frontend

React frontend for planning cloud migrations: projects, resources, dependencies and risk assessment.

**Stack:** Vite, React 18, React Router DOM, Axios, Lucide React, vanilla CSS.

## Setup
Start the backend first (see the [main README](../README.md)).
```bash
cd frontend
cp .env.example .env     # Windows: copy .env.example .env
npm install
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

## Mock vs real API
`.env.example` sets `VITE_USE_MOCK=false`, so the app uses the real backend at `VITE_API_URL`.
If `VITE_USE_MOCK` is unset or anything other than `false`, the app runs on `src/services/mockService.js`, which stores data in the browser's localStorage. AI suggestions need the real backend.
All UI code calls `src/services/apiServices.js`.

## Auth
Login/register return `{ token, user }`. The JWT is stored in localStorage (`ms_token`) and sent as `Authorization: Bearer <token>` by the Axios interceptor in `src/services/api.js`. A 401 on a non-auth call clears the session and redirects to `/login`. Routes other than `/login` and `/register` are protected.

## Routes
`/login`, `/register`, `/projects`, `/resources`, `/dependencies`, `/risk-assessment`

## API contract
Errors: non-2xx with `{ "message": "..." }`.

| Method | Path | Body / query | Response |
|---|---|---|---|
| POST | /auth/register | `{name,email,password}` | `{token,user:{id,name,email}}` |
| POST | /auth/login | `{email,password}` | `{token,user}` |
| GET | /projects | | `[Project]` |
| POST | /projects | `{name,description,sourceEnv,targetEnv,status}` | `Project` |
| PUT | /projects/:id | same as above | `Project` |
| DELETE | /projects/:id | | `{id}` (also removes its resources and dependencies) |
| GET | /resources?projectId= | | `[Resource]` |
| POST | /resources | `{projectId,name,type,environment,criticality}` | `Resource` |
| PUT | /resources/:id | fields above | `Resource` |
| DELETE | /resources/:id | | `{id}` (also removes its dependencies) |
| GET | /dependencies?projectId= | | `[Dependency]` |
| POST | /dependencies | `{projectId,sourceId,targetId,type}` | `Dependency` |
| PUT | /dependencies/:id | `{sourceId,targetId,type}` | `Dependency` |
| DELETE | /dependencies/:id | | `{id}` |
| POST | /projects/:id/suggest-dependencies | | `{suggestions}` |
| GET | /projects/:id/risk-assessment | | `{projectId,score(0-100),level(low\|medium\|high),resourceCount,dependencyCount,findings:[{id,severity,title,detail}],migrationOrder,assessedAt}` |

Every record has `id` (string). `status`: planning, in-progress, completed. `criticality`: low, medium, high, critical. `environment`: production, staging, development.

## Structure
```
src/
  context/AuthContext.jsx   token + user state, login/register/logout
  services/                 api.js (Axios), apiServices.js (switch), mockService.js
  hooks/useProjectScope.js  project list + remembered selection
  components/               Sidebar, Navbar, forms, table, cards, dialogs, states
  pages/                    Login, Register, Projects, Resources, Dependencies, RiskAssessment
  index.css                 design system
```