# EFL Financial Platform

A production-ready web application for Enomy-Finances Limited (EFL), built with Next.js 14, Supabase, and the Anthropic API.

## Features

- **Currency Converter** — live exchange rates for GBP, USD, EUR, BRL, JPY, TRY with tiered EFL fee calculation (fees converted to USD)
- **Investment Calculator** — full quote generation for all 3 investment plans with projected returns at 1, 5 and 10 years, profit, fees and tax breakdowns
- **Dashboard** — saved quotes and transaction history per user
- **Error logging** — all errors logged to Supabase; falls back to localStorage on network failure
- **Dark mode** — automatic via `prefers-color-scheme`
- **Fully responsive** — works on mobile and desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | CSS Modules |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| AI / Live rates | Anthropic Claude API (server-side) |
| Charts | Recharts |
| Deployment | Vercel |

---

## Getting Started

### 1. Prerequisites

- Node.js 18+
- A free [Supabase](https://supabase.com) account
- An [Anthropic API key](https://console.anthropic.com)
- A free [Vercel](https://vercel.com) account (for deployment)

### 2. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/efl-platform.git
cd efl-platform
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and paste the entire contents of `supabase-schema.sql`
3. Click **Run** — this creates all tables and Row Level Security policies
4. Go to **Settings → API** and copy:
   - Project URL
   - `anon` public key
   - `service_role` secret key

### 4. Configure environment variables

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in:

```
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

> **Important:** Never commit `.env.local` to git. It's already in `.gitignore`.

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deployment to Vercel

### Option A: Vercel CLI (recommended)

```bash
npm install -g vercel
vercel
```

Follow the prompts, then add your environment variables:

```bash
vercel env add ANTHROPIC_API_KEY
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
```

Redeploy:

```bash
vercel --prod
```

### Option B: GitHub + Vercel dashboard

1. Push your code to a GitHub repository
2. Go to [vercel.com/new](https://vercel.com/new) and import your repo
3. In **Environment Variables**, add all four keys from `.env.example`
4. Click **Deploy**

Your app will be live at `https://your-project.vercel.app`

### Custom domain (optional)

1. In Vercel dashboard → your project → **Settings → Domains**
2. Add your domain (e.g. `efl-platform.com`)
3. Update your domain's DNS records as instructed

---

## Project Structure

```
efl-platform/
├── app/
│   ├── api/
│   │   ├── convert/route.ts      # Currency conversion API (server-side Anthropic call)
│   │   ├── quote/route.ts        # Investment quote generation
│   │   └── save-quote/route.ts   # Save quote to Supabase
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx                  # Main app with tab navigation
│   └── page.module.css
├── components/
│   ├── CurrencyConverter.tsx     # Currency module UI
│   ├── CurrencyConverter.module.css
│   ├── InvestmentCalculator.tsx  # Investment module UI + chart
│   ├── InvestmentCalculator.module.css
│   ├── Dashboard.tsx             # Saved quotes + transaction history
│   └── Dashboard.module.css
├── lib/
│   ├── calculations.ts           # Investment projection logic
│   ├── constants.ts              # EFL business rules (Annexe A)
│   └── supabase.ts               # DB client + error logging
├── supabase-schema.sql           # Run once in Supabase SQL editor
├── .env.example                  # Copy to .env.local
├── next.config.js
├── tsconfig.json
└── package.json
```

---

## Business Rules Implemented

### Currency Conversion (Annexe A)
- Supported currencies: GBP, USD, EUR, BRL, JPY, TRY
- Minimum transaction: 300 of initial currency
- Maximum transaction: 5,000 of initial currency
- Fee tiers: ≤500 → 3.5% | ≤1,500 → 2.7% | ≤2,500 → 2.0% | >2,500 → 1.5%
- All fees reported in USD

### Investment Plans (Annexe A)
| Plan | Min monthly | Min lump | Max/yr | Return | Fee/mo | Tax |
|---|---|---|---|---|---|---|
| Basic Savings | £50 | — | £20,000 | 1.2–2.4% | 0.25% | None |
| Savings Plan Plus | £50 | £300 | £30,000 | 3–5.5% | 0.30% | 10% above £12k profit |
| Managed Stocks | £150 | £1,000 | Unlimited | 4–23% | 1.30% | 10% >£12k, 20% >£40k |

---

## Error Handling

Per the EFL spec:
- All internal errors are caught and logged to the `error_logs` Supabase table
- On network failure, diagnostic data is saved to `localStorage` with key prefix `efl_error_`
- All API routes return user-friendly error messages
- Input validation runs both client-side and server-side

---

## Adding Authentication

Supabase Auth is already configured. To add a login page:

```tsx
// app/login/page.tsx
import { supabase } from '@/lib/supabase'

// Email/password sign in
await supabase.auth.signInWithPassword({ email, password })

// Or magic link
await supabase.auth.signInWithOtp({ email })
```

The database Row Level Security policies are already set up — users can only see their own quotes and transactions.
