# CareSync — Frontend

CareSync is a healthcare appointment platform for patients, doctors/operators, and administrators. This repository contains the Next.js App Router frontend. The Express/MongoDB API lives in the sibling `caresync-server` repository.

## Tech Stack

- **Framework:** Next.js 16.5.3 (App Router, Turbopack)
- **UI:** React 19, TypeScript (strict), Tailwind CSS v4 (CSS-first tokens in `src/app/globals.css`)
- **Animation:** Framer Motion
- **Notifications:** Sonner via the shared helpers in `src/lib/toast.ts`
- **Auth:** BetterAuth (email/password + Google OAuth) with JWT bearer tokens for backend API calls
- **Payments:** Stripe Checkout (redirect flow)
- **AI Assistant:** CareSync AI service through the backend (`POST /api/ai/chat`); no Gemini/API key is exposed to the browser

## Features

### Public site

- Landing page with hero, trust metrics, how-it-works, featured doctors, departments, and contact sections
- Doctor directory with search, department, location, fee, and sort filters
- Doctor profile pages with available slots and booking entry point
- Departments and About pages
- Contact form that stores support tickets in MongoDB
- Bangla/English-capable CareSync AI Assistant page (`/ai-assistant`, login required); the global chatbot widget is also available in the main layout

### Patient

- Dashboard with appointment overview
- Book a slot, complete Stripe Checkout, and view booking/receipt status
- Appointment history, payment history, and cancel flow
- Profile management with avatar upload (ImgBB)

### Doctor / Operator

- Approved doctors operate through the **Operator** role
- Dashboard overview and analytics/earnings (confirmed + completed appointments)
- Slot management (create/edit/delete) with overlap validation against active slots
- Patient list from confirmed/completed appointments
- Mark a confirmed appointment as **Completed** (`PATCH /api/appointments/:id/complete`)
- Profile management with professional details and avatar upload

### Admin

- Dashboard summary and analytics
- Doctor verification workflow and doctor directory
- Department management
- User management (role changes, suspend/reactivate)
- Appointment and payment/transaction views
- Contact-message inbox with unread badge/bell, filterable list, detail dialog (full message, read/unread, status), and `?ticket=` deep links
- Profile and password management

## Project Structure

```text
src/
  app/
    (auth)/           Login and Register pages
    (main)/           Public pages (home, about, departments, doctors, ai-assistant)
    appointments/     Booking, success, and cancel pages
    dashboard/        Role-based dashboards (admin, operator, patient)
    api/auth/         BetterAuth route handler
  components/
    Home/             Landing page sections
    Shared/           Navbar, Footer, SectionHeading
    appointments/     Booking and appointment UI
    chatbot/          Global AI chat widget
    dashboard/        Admin/operator/patient dashboard components
    ui/               Reusable UI primitives
  hooks/              Dashboard and auth hooks
  lib/
    actions/          Server actions that call the Express API with JWT
    ai/               Shared browser-side AI chat client
    auth.ts           BetterAuth server configuration
    auth-client.ts    BetterAuth client
    toast.ts          Central Sonner toast helpers (dedupe, duration, promise)
  config/             Dashboard navigation metadata
  types/              Shared TypeScript types
```

## Getting Started

### Prerequisites

- Node.js 20+ (Node 24 used during development)
- MongoDB database reachable via `MONGODB_URL` (shared with the backend)
- Running `caresync-server` instance and a Stripe test account

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` (or `.env`) from `.env.example` and fill in real values.
   Never commit real credentials.

3. Start the backend (`caresync-server`) first, then start the frontend:

   ```bash
   npm run dev
   ```

4. Open <http://localhost:3000>.

### Environment Variables

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Secret used by BetterAuth to sign sessions/tokens |
| `BETTER_AUTH_URL` | Public base URL of the frontend (e.g. `http://localhost:3000`) |
| `MONGODB_URL` | MongoDB connection string (shared with the backend) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImgBB API key for profile image uploads |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express backend (e.g. `http://localhost:5000`) |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build + type check |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | TypeScript check |

## Roles and Access

- **User (Patient):** public pages + patient dashboard, booking, payments, profile
- **Operator (Doctor):** approved doctor accounts; slots, patients, earnings, profile
- **Admin:** verification, users, departments, appointments, transactions, messages, profile

Access is enforced by the backend (`verifyToken` / `verifyRole`) and the dashboard layouts redirect users without the required role.

## Known Limitations

- **Stripe only:** payments use Stripe Checkout. Other gateways are not implemented.
- **Prescription page** (`/dashboard/operator/prescriptions`) is a placeholder screen; no prescription records are stored yet.
- **Saved Specialists** (`/dashboard/patient/saved-specialists`) is a placeholder screen; no saved-specialist records are stored yet.
- **AI Assistant** requires a live backend with `GEMINI_API_KEY` configured. Without it the API returns an error and the UI shows an error/retry state.
- **Deployment:** production deployment has not been verified in this workspace. `npm run build` succeeds locally.
- **Secrets:** ensure `.env`, `.env.local`, and any local QA/session artifacts are not committed.
