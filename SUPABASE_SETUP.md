# Supabase Setup & Configuration Guide

This application has been fully refactored to use **real-time Supabase JSON data**. This document explains the architecture, setup process, and how to connect your Supabase instance.

## Architecture Overview

### Data Model Contract
The application uses a **JSON-first** data model with three primary tables:

#### 1. **companies_json** Table
- **Columns:**
  - `json_id` (Primary Key, Integer)
  - `company_id` (Integer, Foreign reference)
  - `short_json` (JSONB) - Used for lists, cards, dashboards
  - `full_json` (JSONB) - Used for detail pages (fetched lazily)

- **Schema Authority:** `/schema/company_short.schema.json` and `/schema/company_full.schema.json`
- **Access Pattern:** All UI fields must map 1:1 to keys defined in these schemas
- **Usage Rules:**
  - Lists & dashboards → fetch `short_json` only
  - Company detail pages → fetch `full_json` only
  - No joins, no normalized queries

#### 2. **innovx_json** Table
- **Columns:**
  - `id` (Primary Key, Integer)
  - `company_id` (Integer)
  - `name` (String)
  - `json_data` (JSONB) - Innovation and emerging tech data

- **Schema Authority:** `/schema/innovx_json.schema.json`
- **Usage:** Displayed on company INNOVX pages

#### 3. **job_role_details_json** Table
- **Columns:**
  - `id` (Primary Key, Integer)
  - `company_id` (Integer)
  - `company_name` (String)
  - `job_role_json` (JSONB) - Hiring rounds, skill sets, job roles

- **Schema Authority:** `/schema/job_role_details_json.schema.json`
- **Usage:** Displayed on hiring rounds & skill sets pages

## Setup Instructions

### Step 1: Create Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project or use an existing one
3. Note your **Project URL** and **Anon Key** from Settings → API

### Step 2: Create Tables

Execute the following SQL in your Supabase SQL Editor:

```sql
-- Create companies_json table
CREATE TABLE companies_json (
  json_id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL UNIQUE,
  short_json JSONB NOT NULL,
  full_json JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create innovx_json table
CREATE TABLE innovx_json (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL UNIQUE,
  name VARCHAR(255),
  json_data JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create job_role_details_json table
CREATE TABLE job_role_details_json (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL UNIQUE,
  company_name VARCHAR(255),
  job_role_json JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Enable RLS (Row Level Security) for public read access
ALTER TABLE companies_json ENABLE ROW LEVEL SECURITY;
ALTER TABLE innovx_json ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_role_details_json ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (no authentication required)
CREATE POLICY "companies_json_read" ON companies_json FOR SELECT USING (true);
CREATE POLICY "innovx_json_read" ON innovx_json FOR SELECT USING (true);
CREATE POLICY "job_role_details_json_read" ON job_role_details_json FOR SELECT USING (true);
```

### Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Update `.env.local` with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### Step 4: Seed Sample Data

Use the sample JSON files provided in `/src/data/` to populate your Supabase tables.

#### For Accenture (companies_json):
```sql
INSERT INTO companies_json (company_id, short_json, full_json)
VALUES (
  1,
  /* Copy content from src/data/company-short-accenture.json */,
  /* Copy content from src/data/company-full-accenture.json */
);
```

#### For Accenture INNOVX (innovx_json):
```sql
INSERT INTO innovx_json (company_id, name, json_data)
VALUES (
  1,
  'Accenture INNOVX',
  /* Copy content from src/data/innovx-accenture.json */
);
```

#### For Atlassian Hiring (job_role_details_json):
```sql
INSERT INTO job_role_details_json (company_id, company_name, job_role_json)
VALUES (
  5,
  'Atlassian',
  /* Copy content from src/data/hiring-rounds-atlassian.json */
);
```

### Step 5: Run the Application

```bash
npm install
npm run dev
```

The application should now load companies from Supabase and display them in real-time.

## Schema Authority & Field Validation

### Enforcing Schema Compliance
All rendered fields must:
1. ✅ Exist in the corresponding schema file
2. ✅ Use exact key names (case-sensitive)
3. ✅ Not use inferred or computed fields
4. ✅ Render "Not Available" if missing from JSON

### Schema Files Location
- `/schema/company_short.schema.json` - Company list/card fields
- `/schema/company_full.schema.json` - Company detail page fields
- `/schema/innovx_json.schema.json` - INNOVX page fields
- `/schema/job_role_details_json.schema.json` - Hiring rounds/skills fields

## Data Service Layer

The application exposes data through four main service modules:

### companiesService.ts
```typescript
fetchAllCompanies()           // Get short_json for all companies
fetchCompanyById(companyId)   // Get full_json for a single company
fetchCompanyStatsAggregate()  // Get company counts by category
```

### innovxService.ts
```typescript
fetchInnovxByCompanyId(companyId)  // Get INNOVX data for one company
fetchAllInnovx()                   // Get INNOVX data for all companies
```

### hiringRoundsService.ts
```typescript
fetchHiringRolesByCompanyId(companyId)  // Get hiring data for one company
fetchAllHiringRoles()                   // Get hiring data for all companies
```

## React Query Hooks

Custom hooks for data fetching with caching and error handling:

```typescript
useCompanies()                    // Fetch all companies
useCompanyById(companyId)         // Fetch one company's full data
useCompanyStats()                 // Fetch company statistics
useInnovxByCompanyId(companyId)   // Fetch INNOVX data
useHiringRolesByCompanyId(companyId) // Fetch hiring data
```

## Empty Database Behavior

If your Supabase tables are empty:
- Dashboard will show "0" companies in all categories
- Companies page will display "No companies found"
- Company detail pages will show "Company not found"
- INNOVX, Hiring Rounds, and Skill Sets pages will show "No data available"

**This is the correct behavior** - the UI renders empty states rather than using fallback data.

## Migration from Mock Data

To migrate from the existing mock JSON files to Supabase:

1. **Extract JSON from files:** `/src/data/*.json` contain sample data structures
2. **Upload to Supabase:** Use the SQL INSERT statements above
3. **Remove static imports:** Mock data imports have been removed from all pages
4. **Verify:** Test each page loads data from Supabase

## Disabling RLS for Development (Optional)

If you need to write/update data during development:

```sql
-- Allow authenticated users to write
CREATE POLICY "companies_json_write" ON companies_json FOR INSERT WITH CHECK (true);
CREATE POLICY "companies_json_update" ON companies_json FOR UPDATE USING (true);
-- Repeat for other tables
```

## Troubleshooting

### "Missing Supabase environment variables" Error
- Ensure `.env.local` exists with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Restart the dev server after updating `.env.local`

### "Failed to load companies" in UI
- Check Supabase tables have data
- Verify RLS policies allow SELECT (should be `USING (true)`)
- Check browser console for detailed error messages
- Ensure correct Supabase URL and key

### Empty Database
- Run the INSERT statements to seed sample data
- Or use Supabase Studio to manually insert JSON data

### TypeScript Errors
- Run `npm install` to ensure all dependencies installed
- Update `src/lib/supabase.ts` if table structure changes

## Performance Notes

- **short_json queries:** Cached for 5 minutes
- **full_json queries:** Cached for 10 minutes (requested on detail page load)
- **INNOVX data:** Cached for 10 minutes
- **Hiring data:** Cached for 10 minutes

Modify cache times in `/src/hooks/useCompanies.ts`, `/src/hooks/useInnovx.ts`, and `/src/hooks/useHiringRoles.ts` as needed.

## Next Steps

1. Create your Supabase account
2. Follow Step 1-3 above
3. Populate tables with data (your own or sample data)
4. Run `npm run dev`
5. Verify data loads on Dashboard and Companies pages

For detailed Supabase documentation: https://supabase.com/docs
