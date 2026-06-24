# AgencyOS Pro

A complete agency management workspace built with React, TypeScript, Tailwind CSS, Supabase, and Vercel.

---

## What's included

- **Cockpit** — KPI dashboard with live metrics, notifications, upcoming meetings, urgent tasks, active projects
- **CRM & Sales** — Kanban pipeline (Lead → Qualified → Proposal → Negotiation → Won / Lost)
- **Projects & Tasks** — Project cards + Kanban task board with assignee filtering
- **Client Portfolio** — Client list with detailed drawer (contract, technical access, history)
- **Financial Center** — Invoices, expenses, profitability overview, PDF invoice export
- **Client Portal** — Shareable view for client-facing updates
- **Team** — Team member management with workload tracking
- **Settings** — Agency name, user profile, currency
- **Auth** — Supabase login (email + password)

---

## Setup in 5 steps

### Step 1 — Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project** and fill in the details
3. Wait ~2 minutes for the project to initialize

### Step 2 — Create the database

1. In your Supabase project, go to **SQL Editor**
2. Paste the contents of `database/schema.sql` and click **Run**
3. *(Optional)* Paste `database/seed.sql` to populate demo data

### Step 3 — Enable authentication

1. In Supabase, go to **Authentication > Providers**
2. Make sure **Email** is enabled (it is by default)
3. Go to **Authentication > Users** and click **Add user**
4. Create your admin account (email + password)

### Step 4 — Configure environment variables

1. Copy `.env.example` to `.env.local`
2. In Supabase, go to **Settings > API**
3. Copy your **Project URL** → `VITE_SUPABASE_URL`
4. Copy your **anon / public** key → `VITE_SUPABASE_ANON_KEY`
5. Copy your **service_role** key → `SUPABASE_SERVICE_KEY` (for API routes)

### Step 5 — Deploy to Vercel

1. Push this project to GitHub
2. Go to [vercel.com](https://vercel.com), click **New Project**, import from GitHub
3. In Vercel project settings → **Environment Variables**, add:
   - `SUPABASE_URL` — your Supabase project URL
   - `SUPABASE_SERVICE_KEY` — your service role key
   - `VITE_SUPABASE_URL` — same URL (needed for the frontend auth)
   - `VITE_SUPABASE_ANON_KEY` — your anon key
4. Click **Deploy**

---

## Running locally

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`

For the API routes to work locally, you'll need the Vercel CLI:

```bash
npm install -g vercel
vercel dev
```

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript + Tailwind CSS v4 |
| Backend | Vercel Serverless Functions (Node.js) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (Email/Password) |
| Deploy | Vercel |

---

## Customization

### Agency branding
Go to **Settings** in the app to update your agency name, tagline, user profile, and currency. Changes are saved to the browser (localStorage) and reflected in the sidebar and invoice PDFs.

### Adding features
All pages are in `src/pages/`. Each page fetches data from `/api/` routes. The database schema is in `database/schema.sql`.

---

## Support

If you have any questions about setup or customization, check the **How It Works** guide inside the app.

