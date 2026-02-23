# Troubleshooting Guide

## Common Issues & Solutions

### Startup & Environment

#### Error: "Missing Supabase environment variables"

**Root Cause:** `.env.local` file not created or missing credentials

**Solution:**
```bash
# 1. Create .env.local in project root
cp .env.example .env.local

# 2. Edit .env.local and add your credentials
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxxx

# 3. IMPORTANT: Restart dev server
npm run dev
```

**Note:** `.env.local` must be in the **project root**, not in `src/`

---

#### Error: "Variable is undefined" or blank/missing values

**Root Cause:** Environment variables not loaded

**Checklist:**
- [ ] `.env.local` exists in project root
- [ ] `VITE_` prefix used (Vite-specific)
- [ ] No quotes around values
- [ ] Dev server restarted after creating `.env.local`
- [ ] File is not in `.gitignore` preventing access

**Test:**
```typescript
// In any component, add this temporarily:
console.log("Supabase URL:", import.meta.env.VITE_SUPABASE_URL);
console.log("Anon Key:", import.meta.env.VITE_SUPABASE_ANON_KEY);
```

---

### Data Loading Issues

#### Error: "Failed to load companies" in UI

**Possible Causes:**

1. **Supabase connection failed**
   - Check browser console for network errors
   - Verify `VITE_SUPABASE_URL` is correct
   - Ensure URL starts with `https://`

2. **Supabase tables don't exist**
   - Go to Supabase SQL Editor
   - Run setup SQL from `SUPABASE_SETUP.md`
   - Verify tables appear in Table Editor

3. **RLS policies blocking access**
   ```sql
   -- Check if policies exist:
   SELECT * FROM pg_policies 
   WHERE tablename IN ('companies_json', 'innovx_json', 'job_role_details_json');
   
   -- If missing, create them:
   CREATE POLICY "read_all" ON companies_json FOR SELECT USING (true);
   CREATE POLICY "read_all" ON innovx_json FOR SELECT USING (true);
   CREATE POLICY "read_all" ON job_role_details_json FOR SELECT USING (true);
   ```

4. **Anon key has insufficient permissions**
   - Go to Supabase Settings → API
   - Verify you're using the **Anon** key, not **Service Role**
   - Copy exact key without extra spaces

**Debug Steps:**
```typescript
// In console, test the connection:
import { supabase } from '@/lib/supabase';

const { data, error } = await supabase
  .from('companies_json')
  .select('*')
  .limit(1);
  
console.log('Data:', data);
console.log('Error:', error);
```

---

#### Page Shows "No companies found" or "Company not found"

**Possible Causes:**

1. **Database is empty**
   - Add sample data (see step 6 in `QUICKSTART.md`)
   - Or insert your own data via SQL Editor

2. **Data doesn't match expected structure**
   - Check JSON fields match schema in `/schema/`
   - Use exact key names (case-sensitive)
   - Example:
     ```json
     // ✅ CORRECT
     {
       "company_id": 1,
       "name": "Accenture",
       "short_name": "Accenture",
       "logo_url": "https://..."
     }
     
     // ❌ WRONG (wrong key names)
     {
       "id": 1,
       "company_name": "Accenture", // Should be "name"
       "shortName": "Accenture"     // Should be "short_name"
     }
     ```

3. **Wrong table being queried**
   - Dashboard → queries `companies_json` (short_json column)
   - Detail page → queries `companies_json` (full_json column)
   - INNOVX page → queries `innovx_json` (json_data column)
   - Hiring page → queries `job_role_details_json` (job_role_json column)

---

#### Specific Page Shows No Data

**Companies Page:**
```typescript
// Debug: Check what's being fetched
const { data, error, isLoading } = useCompanies();
console.log('Companies data:', data);
console.log('Error:', error);
console.log('Loading:', isLoading);
```

**Company Detail Page:**
```typescript
// Ensure both queries work:
const { data: companies } = useCompanies();       // For header
const { data: fullData } = useCompanyById(id);    // For content
console.log('Short data:', companies);
console.log('Full data:', fullData);
```

**INNOVX Page:**
```typescript
const { data, error } = useInnovxByCompanyId(id);
console.log('INNOVX data:', data);
console.log('Error:', error);
```

**Hiring Rounds Page:**
```typescript
const { data, error } = useHiringRolesByCompanyId(id);
console.log('Hiring data:', data);
console.log('Error:', error);
```

---

### React Query & Caching Issues

#### Data Not Updating After Manual Database Change

**Root Cause:** React Query cache is still valid

**Solutions:**

1. **Wait for cache to become stale** (default 5-10 minutes)
2. **Clear browser cache manually:**
   ```typescript
   // In browser console:
   // ForChrome: DevTools → Application → Cache Storage → Clear
   // For React Query cache specifically:
   import { useQueryClient } from '@tanstack/react-query';
   const queryClient = useQueryClient();
   queryClient.invalidateQueries({ queryKey: ['companies'] });
   ```

3. **Disable caching during development** (temporary):
   ```typescript
   // In useCompanies.ts hook:
   staleTime: 0,  // Immediately stale
   gcTime: 0,     // Don't cache
   ```

4. **Manually refetch:**
   ```typescript
   const { data, refetch } = useCompanies();
   // Then call refetch() when needed
   ```

---

### TypeScript Errors

#### Error: "Property 'xyz' does not exist on type 'CompanyShort'"

**Root Cause:** Accessing a field that's not in the interface

**Solution:**
1. Check field definition in `/schema/company_short.schema.json`
2. If it should exist, add to schema and update interface in `companiesService.ts`
3. If it's in `full_json`, use `useCompanyById()` instead of `useCompanies()`

**Example:**
```typescript
// ❌ WRONG - overview_text not in short_json
const { data: companies } = useCompanies();
companies[0].overview_text  // Error!

// ✅ CORRECT - overview_text is in full_json
const { data: company } = useCompanyById(1);
company?.overview_text  // Works!
```

---

#### Error: "Cannot read property of undefined"

**Root Cause:** Data not loaded yet or missing from JSON

**Solution:**
```typescript
// ✅ Use optional chaining
const overview = data?.overview_text || "Not Available";

// ✅ Check if data exists
if (!data) return <Loading />;
if (!data.overview_text) return <div>Not Available</div>;

// ❌ Don't do this (will crash)
const overview = data.overview_text;  // May be undefined
```

---

### Performance Issues

#### App Feels Slow / Lots of Network Requests

**Checklist:**

1. **Check cache times** (too short = too many requests)
   ```typescript
   // In useCompanies.ts:
   staleTime: 5 * 60 * 1000,  // 5 minutes
   gcTime: 30 * 60 * 1000,    // 30 minutes - increase these
   ```

2. **Check for duplicate queries**
   ```typescript
   // In React DevTools → Profiler:
   // Should see one request per component mount
   // Not multiple requests per second
   ```

3. **Monitor network tab**
   - Open DevTools → Network tab
   - Should see 1-3 requests on page load
   - Subsequent navigations should use cache

4. **Lazy loading working?**
   - Detail page should NOT fetch until navigated to
   - Check Network tab - full_json request only on detail page

---

### Supabase Connection Issues

#### Cannot Connect to Supabase Database

**Verify Supabase Status:**
1. Go to [https://status.supabase.com](https://status.supabase.com)
2. Check if there are any incidents
3. Try accessing Supabase Dashboard directly

**Test Connection Directly:**
```bash
# From terminal, test with curl:
curl -i 'https://your-project.supabase.co/rest/v1/companies_json?select=*' \
  -H "Authorization: Bearer YOUR_ANON_KEY"

# Should return JSON if working
```

**Check Firewall/Network:**
- Some corporate networks block external APIs
- Try on mobile hotspot or different network
- Check if VPN is interfering

---

#### "Insufficient Permissions" or 403 Error

**Solutions:**
1. Reset your Anon Key:
   - Supabase → Settings → API → Regenerate
2. Verify RLS policies are correct:
   ```sql
   SELECT * FROM pg_policies 
   WHERE tablename = 'companies_json';
   ```
3. Check key hasn't expired:
   - Keys don't expire, but may be revoked

---

### Browser & Development Issues

#### Styles Look Wrong or Components Not Rendering

**Solutions:**
1. **Clear browser cache:**
   - DevTools → Application → Clear site data
   - Or CTL+Shift+Delete (Windows) / CMD+Shift+Delete (Mac)

2. **Restart dev server:**
   ```bash
   # Stop: CTL+C
   # Restart:
   npm run dev
   ```

3. **Check console for errors:**
   - DevTools → Console tab
   - Fix any red errors

---

#### App Works Locally But Fails in Production Build

**Checklist:**
1. **Environment variables in production:**
   ```bash
   # Build process might not include .env.local
   # Set env vars on your hosting platform instead
   ```

2. **CORS issues in production:**
   - Supabase → Settings → API → CORS settings
   - Add your production domain

3. **Build step errors:**
   ```bash
   npm run build  # Test the build locally
   npm run preview  # Preview production build
   ```

---

### Getting Help

#### If Issue Persists:

1. **Check existing fixes:**
   - Review `SUPABASE_SETUP.md`
   - Review `REFACTORING_SUMMARY.md`
   - Check schema files in `/schema/`

2. **Copy error message and:**
   - Google the exact error
   - Check Supabase docs: https://supabase.com/docs
   - Check React Query docs: https://tanstack.com/query/latest

3. **Add debug logs:**
   ```typescript
   console.log('Company ID:', companyId);
   console.log('Full data:', fullData);
   console.log('Error:', error);
   console.log('Loading:', isLoading);
   ```

4. **Verify database directly:**
   - Go to Supabase Table Editor
   - Check tables exist and have data
   - Verify JSON structure

---

## Quick Checklist on Setup

Use this checklist when starting from scratch:

- [ ] `.env.local` created with Supabase credentials
- [ ] `npm install` completed without errors
- [ ] Supabase tables created (companies_json, innovx_json, job_role_details_json)
- [ ] RLS policies created for SELECT
- [ ] Sample data inserted into tables
- [ ] `npm run dev` starts without errors
- [ ] Dashboard shows company count > 0
- [ ] Companies page displays list
- [ ] Click company → detail page loads
- [ ] No red errors in browser console
- [ ] No red errors in terminal

---

**Still stuck?** Double-check `.env.local` and Supabase table setup - those solve 90% of issues! 🔧
