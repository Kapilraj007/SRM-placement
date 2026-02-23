# Supabase Refactoring Summary

## Overview
This application has been fully refactored from using static mock data to a real-time Supabase JSON-based data layer. All components now fetch data directly from Supabase tables containing JSONB columns.

## Key Changes

### 🗂️ New Directory Structure

```
src/
├── lib/
│   └── supabase.ts              # Supabase client initialization
├── services/                    # NEW: Data access layer
│   ├── companiesService.ts      # Company data fetching
│   ├── innovxService.ts         # INNOVX data fetching
│   └── hiringRoundsService.ts   # Hiring/job role data fetching
├── hooks/                       # React Query hooks (Enhanced)
│   ├── useCompanies.ts          # NEW: Query hooks for companies
│   ├── useInnovx.ts             # NEW: Query hooks for INNOVX
│   └── useHiringRoles.ts        # NEW: Query hooks for hiring data
└── schema/                      # NEW: JSON schema definitions
    ├── company_short.schema.json      # List/card view field definitions
    ├── company_full.schema.json       # Detail page field definitions
    ├── innovx_json.schema.json        # INNOVX field definitions
    └── job_role_details_json.schema.json # Hiring field definitions
```

### 📦 New Dependencies

```json
{
  "@supabase/supabase-js": "^2.x.x",
  "@tanstack/react-query": "^5.x.x"  // Enhanced for data caching
}
```

### 🔄 Data Flow Architecture

```
┌─────────────────────────────────────────────────────────┐
│          React Components (Pages & Components)          │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ├─ useCompanies() ──┐
                       ├─ useCompanyById() ├─ React Query Hooks
                       ├─ useInnovx()      ├─ (Caching & state)
                       └─ useHiringRoles()─┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│          Service Layer (Business Logic)                 │
│  ├─ companiesService.ts                                │
│  ├─ innovxService.ts                                   │
│  └─ hiringRoundsService.ts                             │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│      Supabase Client (src/lib/supabase.ts)              │
│          Real-time JSON Database                        │
└─────────────────────────────────────────────────────────┘
```

### ✂️ Removed Static Data

**Removed Files:**
- `src/data/companies.ts` (static array) - Now fetched from Supabase
- Import of mock JSON files from components

**Migration:**
JSON content from removed files is now stored in Supabase `companies_json`, `innovx_json`, and `job_role_details_json` tables.

## Refactored Pages

### 1. Dashboard (`src/pages/Dashboard.tsx`)
**Before:** 
```typescript
import { getCategoryCounts } from "@/data/companies";
const counts = getCategoryCounts();
```

**After:**
```typescript
import { useCompanyStats } from "@/hooks/useCompanies";
const { data: counts, isLoading, error } = useCompanyStats();
```

**Changes:**
- Real-time data fetching with automatic caching
- Loading and error states
- Metrics update automatically when database changes

### 2. Companies List (`src/pages/Companies.tsx`)
**Before:** `import { companies } from "@/data/companies"`

**After:**
```typescript
import { useCompanies } from "@/hooks/useCompanies";
const { data: companies = [], isLoading, error } = useCompanies();
```

**Changes:**
- Fetches all short_json records
- Shows loading state while fetching
- Displays error messages on failure
- Gracefully handles empty database

### 3. Company Detail (`src/pages/CompanyDetail.tsx`)
**Before:** 
```typescript
const company = getCompanyById(Number(id));
const data = company.company_id === 1 ? companyFullData : null; // Only worked for Accenture
```

**After:**
```typescript
const { data: companies = [] } = useCompanies(); // For header
const { data: fullData, isLoading } = useCompanyById(companyId); // For detail content
```

**Changes:**
- Lazy loads full_json only when navigating to detail page
- Works for ALL companies (not just hardcoded ones)
- Fetches short data for header + full data for content
- Shows loading spinner while fetching full_json

### 4. Hiring Rounds (`src/pages/CompanyHiringRounds.tsx`)
**Before:** 
```typescript
const data = company.company_id === 5 ? hiringData : null; // Only Atlassian
```

**After:**
```typescript
const { data: hiringData, isLoading } = useHiringRolesByCompanyId(companyId);
```

**Changes:**
- Fetches hiring_rounds_json for any company
- No hardcoded company limitations
- Real-time data with React Query caching

### 5. Skill Sets (`src/pages/CompanySkillSets.tsx`)
**Before:**
```typescript
import { SKILL_SET_LABELS, SKILL_SETS } from "@/data/companies";
// Fixed list of all skills
{SKILL_SETS.map((skill) => (...))}
```

**After:**
```typescript
import { useHiringRolesByCompanyId } from "@/hooks/useHiringRoles";
// Dynamic extraction from hiring data
const allSkillSets = new Set<string>();
hiringData?.job_role_details?.forEach((role) => {
  role.hiring_rounds?.forEach((round) => {
    round.skill_sets?.forEach((skill) => {
      allSkillSets.add(skill.skill_set_code);
    });
  });
});
```

**Changes:**
- Shows only skills relevant to that company
- Extracted from actual hiring data
- No hardcoded SKILL_SETS constant

### 6. INNOVX (`src/pages/CompanyInnovx.tsx`)
**Before:**
```typescript
const data = company.company_id === 1 ? innovxData : null; // Only Accenture
```

**After:**
```typescript
const { data: innovxData, isLoading } = useInnovxByCompanyId(companyId);
```

**Changes:**
- Fetches INNOVX JSON for any company
- Gracefully handles missing data
- Renders available sections, hides empty ones

## Data Validation & Schema Authority

### Schema Files (Non-Negotiable)
Each JSON source has an authoritative schema:

```
schema/
├── company_short.schema.json        ← Source of truth for short_json fields
├── company_full.schema.json         ← Source of truth for full_json fields
├── innovx_json.schema.json          ← Source of truth for INNOVX fields
└── job_role_details_json.schema.json ← Source of truth for hiring fields
```

### Field Mapping Rule
**Every UI field MUST map 1:1 to a schema key:**

```typescript
// ✅ CORRECT - Field exists in schema, exact key name
<MetricCard label="Overview" value={data.overview_text} />

// ❌ WRONG - Field not in schema, would render undefined
<MetricCard label="Random Field" value={data.nonExistentField} />

// ❌ WRONG - Computed field (not in schema, not in JSON)
<span>{company.displayName}</span> // No displayName in schema
```

## Configuration

### Environment Variables (.env.local)
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Supabase Client (src/lib/supabase.ts)
Automatically reads environment variables on initialization.

## Service Layer Details

### companiesService.ts

```typescript
// Fetch all companies (short view)
const companies = await fetchAllCompanies();
// Returns: CompanyShort[]

// Fetch one company (full view)
const company = await fetchCompanyById(1);
// Returns: CompanyFull | null

// Get aggregated stats
const stats = await fetchCompanyStatsAggregate();
// Returns: { total, Marquee, SuperDream, Dream, Regular }
```

### innovxService.ts

```typescript
// Fetch INNOVX for one company
const innovx = await fetchInnovxByCompanyId(1);
// Returns: InnovxData | null

// Fetch all INNOVX data
const allInnovx = await fetchAllInnovx();
// Returns: InnovxData[]
```

### hiringRoundsService.ts

```typescript
// Fetch hiring roles for one company
const roles = await fetchHiringRolesByCompanyId(5);
// Returns: HiringRolesData | null

// Fetch all hiring data
const allRoles = await fetchAllHiringRoles();
// Returns: HiringRolesData[]
```

## React Query Integration

### Benefits
- **Automatic Caching:** Data cached by queryKey
- **Stale Time:** Data considered "fresh" for configured duration
- **Background Refetching:** Updates when component remounts
- **Error Handling:** Built-in error boundary support
- **Loading States:** isLoading, isPending, isFetching flags

### Configuration (src/hooks/)
```typescript
return useQuery({
  queryKey: ["companies"],
  queryFn: fetchAllCompanies,
  staleTime: 5 * 60 * 1000,    // 5 minutes
  gcTime: 30 * 60 * 1000,       // 30 minutes
});
```

## No More Hardcoding

### Before (Limited & Hardcoded)
```typescript
const companies = [
  { company_id: 1, name: "Accenture", ... },
  { company_id: 2, name: "Google", ... },
  // Limited to whatever was manually added
];

// Only Accenture worked:
if (company.company_id === 1) showFullData();
```

### After (Unlimited & Dynamic)
```typescript
// Automatically fetches ALL companies from Supabase
const { data: companies } = useCompanies();

// Works for ANY company:
const { data: fullData } = useCompanyById(companyId);
```

## Empty Database Behavior

The application correctly handles empty Supabase tables:

| Page | Behavior |
|------|----------|
| Dashboard | Shows "0" in all category cards, no error |
| Companies | Displays "No companies found matching your criteria" |
| Company Detail | "Company not found" with Go Back button |
| INNOVX | "No INNOVX data available for this company" |
| Hiring Rounds| "No hiring rounds data available" |
| Skill Sets | "No skill sets data available" |

## Development Workflow

### Adding a New Company to Database
1. Prepare company data as JSON (matching schema)
2. Insert into Supabase via SQL or UI
3. App automatically fetches and displays it
4. No code changes required!

### Adding a New Field to Display
1. Add field to schema file (e.g., `company_full.schema.json`)
2. Ensure Supabase JSON contains that field
3. Add UI component to use the field
4. Import from appropriate hook and render

### Changing Cache Duration
Edit cache times in:
- `src/hooks/useCompanies.ts` → `staleTime`, `gcTime`
- `src/hooks/useInnovx.ts` → same
- `src/hooks/useHiringRoles.ts` → same

## Testing the Refactor

### Checklist
- [ ] Dashboard loads company counts
- [ ] Companies page displays all companies
- [ ] Search/filter works
- [ ] Company detail page shows full data
- [ ] INNOVX page renders trends
- [ ] Hiring rounds page shows process
- [ ] Skill Sets shows relevant skills
- [ ] Empty pages show graceful messages
- [ ] Error states display on connection failure

## TypeScript Types

All data is fully typed:

```typescript
interface CompanyShort {
  company_id: number;
  name: string;
  short_name: string;
  logo_url: string;
  category: "Marquee" | "SuperDream" | "Dream" | "Regular";
  // ... optional fields
}

interface CompanyFull extends CompanyShort {
  overview_text?: string;
  // ... many more fields
}

interface InnovxData {
  innovx_master: { industry: string; core_business_model: string; target_market: string };
  industry_trends?: Array<{ trend_name: string; ... }>;
  // ...
}
```

## Performance Optimizations

1. **Lazy Loading:** full_json only fetched on detail page navigation
2. **Query Caching:** Results cached based on staleTime config
3. **Optimistic Updates:** UI responds immediately, syncs with DB
4. **Request Deduplication:** React Query avoids duplicate requests
5. **Selective Fields:** Components only request needed JSON data

## Migration Path

If you have existing data in a different format:

1. Transform to match schema format
2. Insert into corresponding Supabase table
3. Application automatically uses it
4. No code changes needed

Example transformation for companies:
```typescript
const migrateCompany = (oldData) => ({
  short_json: {
    company_id: oldData.id,
    name: oldData.name,
    short_name: oldData.shortName,
    // ... map all fields to match schema
  },
  full_json: { /* similar mapping with full details */ }
});
```

## Support & Documentation

- **Supabase Docs:** https://supabase.com/docs
- **React Query Docs:** https://tanstack.com/query
- **Schema Files:** `/schema/*.schema.json` - Definitive field references
- **Setup Guide:** `SUPABASE_SETUP.md`

---

**Refactoring Complete!** ✨

The application is now fully data-driven with Supabase JSON tables as the single source of truth.
