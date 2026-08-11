# EduEnroll — Frontend

React + TypeScript + Vite + Tailwind CSS client for EduEnroll, wired to the [EduEnroll backend](../eduenroll-backend).

## Tech Stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** — custom forest-green design system (see `tailwind.config.js`)
- **TanStack Query** — server-state caching, mutations, and cache invalidation
- **React Router** — routing + role-based protected routes
- **React Hook Form + Zod** — typed form validation
- **Axios** — API client with automatic access-token refresh
- **Recharts** — GPA trend, department enrollment, course popularity charts
- **Framer Motion** — page/element entrance animations
- **react-hot-toast** — notifications

## Design System

The theme follows the product brief: **Forest Green** (`#14532D`) primary, **Light Green** (`#DCFCE7`) secondary, **Emerald** (`#10B981`) accent, on white/light-gray surfaces, with rounded cards, soft shadows, and a subtle glass effect on the navbar. Headings use **Sora**, body text uses **Inter**, and data/IDs (course codes, student numbers) use **JetBrains Mono** for a tabular, dashboard feel.

The signature element is the **seat meter** (`components/ui/SeatMeter.tsx`) — a thin capacity bar shown on every course card, in the catalogue, course details, and admin course list. It's a direct visual expression of the product's core promise: students always see their real odds of getting a seat before registering, and over-enrollment is structurally impossible.

## Getting Started

### 1. Install dependencies

```bash
cd eduenroll-frontend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# VITE_API_URL should point at the backend, e.g. http://localhost:5000/api/v1
```

### 3. Run the dev server

```bash
npm run dev        # http://localhost:5173
```

Make sure the [backend](../eduenroll-backend) is running (default `http://localhost:5000`) and seeded (`npm run prisma:seed` in the backend) so you have accounts to log in with.

### Login with the seeded accounts

| Role  | Email | Password |
|---|---|---|
| Admin | admin@eduenroll.edu | Admin@12345 |
| Student | jane.doe@eduenroll.edu | Student@123 |

(Instructor accounts don't have a frontend login flow in this MVP — instructors are managed by admins.)

## Architecture

```
src/
├── components/
│   ├── ui/          # Design-system primitives: Button, Input, Card, Modal, Badge, SeatMeter…
│   ├── layout/       # Sidebar, Topbar, DashboardLayout (the authenticated app shell)
│   └── common/       # ProtectedRoute (role-gated routing)
├── context/          # AuthContext — holds the current user, login/register/logout, silent refresh on load
├── services/         # One typed module per API resource (authService, courseService, registrationService…)
├── hooks/            # useDebounce, etc.
├── lib/               # axios instance (api.ts) with a 401 → refresh → retry interceptor, cn/format helpers
├── types/             # Shared TS types mirroring the backend's Prisma models
├── pages/
│   ├── auth/          # Login, Register
│   ├── student/        # Dashboard, Courses, Course details, My Registrations, Timetable, Transcript
│   └── admin/           # Dashboard, Students, Instructors, Departments, Semesters, Courses, Registrations, Reports
├── App.tsx             # Route tree
└── main.tsx             # Providers: Router, QueryClient, AuthProvider, Toaster
```

**Auth flow:** on login/register, the backend returns a short-lived access token (kept in memory only, never localStorage) and sets an httpOnly refresh-token cookie. `lib/api.ts` attaches the access token to every request and, on a 401, transparently calls `/auth/refresh` once and retries the original request — so a page reload or an expired token never forces an unexpected logout while the refresh cookie is still valid.

**Data fetching:** every page uses TanStack Query (`useQuery`/`useMutation`) against the `services/` layer — no component talks to axios directly. Mutations invalidate the relevant query keys (e.g. registering for a course invalidates `courses`, `registrations`, and `dashboard`) so the UI stays in sync without manual refetch logic.

## Pages Implemented

- **Public:** Landing page, Login, Register (student self-service), 404
- **Student:** Dashboard (stats + GPA trend), Course catalogue (search/filter/register), Course details, My Registrations (drop), Timetable (weekly grid), Transcript (per-semester GPA + CGPA), Profile
- **Admin:** Dashboard (totals + charts), Students (CRUD), Instructors (create/list/delete), Departments (CRUD), Semesters (create, activate, close registration), Courses (CRUD with prerequisites/schedule), Registrations (approve/reject/grade per course roster), Reports (enrollment share + course popularity)

## Extending

- Add an **Instructor** login/dashboard (view assigned courses, submit grades) using the same `ProtectedRoute allow={["INSTRUCTOR"]}` pattern already in `App.tsx`.
- Wire up **dark mode** — `tailwind.config.js` already has `darkMode: "class"` and CSS variables are in place in `index.css`; add a toggle that flips a class on `<html>`.
- The backend's Swagger/CSV-export/PDF-transcript "nice-to-haves" would surface here as a download button on `TranscriptPage.tsx` and `AdminReportsPage.tsx` once those endpoints exist.
