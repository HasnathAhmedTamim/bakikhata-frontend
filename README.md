# BakiKhata+ — Frontend

A shop due-ledger web app built with **Next.js 16**, **TypeScript**, and **Tailwind CSS**.

## Features

- **Authentication** — JWT-based login; token stored in `localStorage`; protected routes via `useRequireAuth` hook
- **Customer management** — Add, search, sort, filter, and paginate customers; archive (soft delete) and restore
- **Ledger** — Per-customer due/payment entries with running balance
- **Customer statement** — Date-range account statement with opening/closing balance; print to PDF support
- **WhatsApp reminders** — Generate and copy reminder messages; view last 5 sent reminders per customer
- **Dashboard** — Summary of total due, total customers, and recent activity
- **Toast notifications** — Auto-dismissing success/error toasts across all actions
- **Confirm modal** — Confirmation prompt before destructive actions (archive, delete)
- **Mobile-responsive** — Hamburger nav menu on small screens

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Auth | JWT via `localStorage` |
| HTTP | Native `fetch` with typed wrappers in `src/lib/api.ts` |

## Project Structure

```
src/
├── app/
│   ├── login/          # Login page
│   ├── dashboard/      # Dashboard summary
│   └── customers/
│       ├── page.tsx              # Customer list (search/sort/filter/paginate/archive)
│       └── [id]/
│           ├── page.tsx          # Customer detail + ledger entries
│           └── statement/
│               └── page.tsx      # Account statement with date range
├── components/
│   ├── Card.tsx          # Reusable card wrapper
│   ├── Modal.tsx         # Base modal
│   ├── ConfirmModal.tsx  # Confirm-before-action modal
│   ├── ReminderModal.tsx # WhatsApp reminder modal with history
│   ├── Toast.tsx         # useToasts hook + Toasts component
│   └── TopBar.tsx        # Nav bar with mobile hamburger menu
├── hooks/
│   └── useRequireAuth.ts # Redirect to /login if not authenticated
├── lib/
│   ├── api.ts      # Typed fetch wrappers for all backend endpoints
│   ├── auth.ts     # Token helpers
│   ├── download.ts # CSV download helper
│   ├── env.ts      # API base URL from env
│   └── errors.ts   # Error message extraction
└── types/
    └── baki.ts     # Shared TypeScript types
```

## Getting Started

### Prerequisites

- Node.js 20+
- BakiKhata+ backend running (see `../bakikhata-plus/`)

### Environment

Create `.env.local` in this directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
npm start
```

### Type-check

```bash
npx tsc --noEmit
```

## Backend

The Go backend lives in [`../bakikhata-plus/`](../bakikhata-plus/). Start it with:

```bash
go run cmd/api/main.go -config config/config.yaml
```

Run database migrations before first use:

```bash
go run cmd/migrate/main.go -db ./bakikhata.db -migrations migrations
```
