# Quick Start Guide

Get your application connected to Supabase in 5 minutes.

## Prerequisites
- Node.js 18+
- npm or bun
- Supabase account (free at https://supabase.com)

## Steps

### 1. Install Dependencies (Already Done ✓)
```bash
npm install
```

### 2. Create Supabase Database

Go to [Supabase Dashboard](https://app.supabase.com):

1. Click **New Project**
2. Name it (e.g., "placement-insights")
3. Set a database password
4. Select your region
5. Wait for database to initialize (2-3 minutes)

### 3. Get Your Credentials

In Supabase Dashboard:
1. Go to **Settings** → **API**
2. Copy your **Project URL** and **Anon Key**

### 4. Create Tables

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **New Query**
3. Paste this SQL and run it:

```sql
-- Create companies_json table
CREATE TABLE companies_json (
  json_id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL UNIQUE,
  short_json JSONB NOT NULL,
  full_json JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- Create innovx_json table
CREATE TABLE innovx_json (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL UNIQUE,
  name VARCHAR(255),
  json_data JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- Create job_role_details_json table
CREATE TABLE job_role_details_json (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL UNIQUE,
  company_name VARCHAR(255),
  job_role_json JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- Enable public read access
ALTER TABLE companies_json ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read_all" ON companies_json FOR SELECT USING (true);

ALTER TABLE innovx_json ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read_all" ON innovx_json FOR SELECT USING (true);

ALTER TABLE job_role_details_json ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read_all" ON job_role_details_json FOR SELECT USING (true);
```

### 5. Update Environment Variables

1. In your project root, create/edit `.env.local`:
```env
VITE_SUPABASE_URL=your-project-url-here
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

2. Replace with your actual credentials from Step 3

### 6. (Optional) Add Sample Data

To see the app work immediately, populate your database:

1. Go to Supabase SQL Editor
2. Paste and run:

```sql
INSERT INTO companies_json (company_id, short_json, full_json)
VALUES (
  1,
  '{
    "company_id": 1,
    "name": "Accenture plc",
    "short_name": "Accenture",
    "logo_url": "https://logo.clearbit.com/accenture.com",
    "category": "Marquee",
    "nature_of_company": "Consulting & IT Services",
    "headquarters_address": "Dublin, Ireland",
    "employee_size": "740,000+",
    "incorporation_year": 1989
  }',
  '{
    "company_id": 1,
    "name": "Accenture plc",
    "short_name": "Accenture",
    "logo_url": "https://logo.clearbit.com/accenture.com",
    "category": "Marquee",
    "incorporation_year": 1989,
    "overview_text": "Accenture is a global professional services company...",
    "nature_of_company": "Public",
    "headquarters_address": "Dublin, Ireland",
    "annual_revenue": "$64.1B (FY2024)",
    "annual_profit": "$7.2B net income",
    "vision_statement": "To drive continuous innovation..."
  }'
);
```

### 7. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

## Test It Works

1. **Dashboard:** Should show "1" company in "Marquee" category
2. **Companies:** Should show "Accenture" card
3. **Click Accenture:** Detail page shows full company info
4. **Error?** Check console and `.env.local` credentials

## Next Steps

- Add more companies! Edit JSON in Supabase SQL Editor
- See `SUPABASE_SETUP.md` for detailed configuration
- See `REFACTORING_SUMMARY.md` for architecture details
- Check schema files in `/schema/` folder for field definitions

## Common Issues

### Error: "Missing Supabase environment variables"
- Ensure `.env.local` exists in project root (not in src/)
- Restart dev server after creating `.env.local`
- No quotes around values in .env.local

### Error: "Failed to load companies"
- Verify Supabase tables exist (check SQL Editor)
- Check RLS policies are set to `USING (true)` for SELECT
- Ensure database has data to load

### Empty pages / "No companies found"
- Database is empty - add sample data from Step 6
- Check data was inserted: Go to Supabase Table Editor

### Connection refused error
- Wrong Supabase URL in `.env.local`
- Check URL starts with `https://`
- Copy exact URL from Supabase Settings → API

## What's Working Now

✅ Real-time data fetching from Supabase  
✅ Automatic caching with React Query  
✅ Dashboard with live company counts  
✅ Companies list from database  
✅ Company detail pages (works for any company)  
✅ INNOVX innovation tracking  
✅ Hiring rounds & skill sets  
✅ Empty database handling  
✅ Error states & loading spinners  

## File Structure Reference

```
project-root/
├── .env.local              ← Your Supabase credentials (create this!)
├── .env.example            ← Template (reference only)
├── src/
│   ├── lib/supabase.ts     ← Supabase client
│   ├── services/           ← Data fetching logic
│   ├── hooks/              ← React Query hooks
│   └── pages/              ← Refactored components
├── schema/                 ← JSON schema definitions
└── SUPABASE_SETUP.md       ← Detailed setup guide
```

## Architecture at a Glance

```
User Interface (React Pages)
         ↓
   React Query Hooks (useCompanies, etc.)
         ↓
   Service Layer (companiesService.ts, etc.)
         ↓
   Supabase Client (lib/supabase.ts)
         ↓
   Supabase Server (JSON Tables)
```

No more static mock data! Everything is live from Supabase.

---

**Done!** Your application is now connected to Supabase. 🎉

Have questions? See `SUPABASE_SETUP.md` or `REFACTORING_SUMMARY.md`.
