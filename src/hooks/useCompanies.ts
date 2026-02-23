import { useQuery } from "@tanstack/react-query";
import {
  fetchAllCompanies,
  fetchCompanyById,
  fetchCompanyStatsAggregate,
  type CompanyShort,
  type CompanyFull,
} from "@/services/companiesService";

/**
 * Hook to fetch all companies with short_json data
 * Used for lists, dashboards, and search
 */
export function useCompanies() {
  return useQuery({
    queryKey: ["companies"],
    queryFn: fetchAllCompanies,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

/**
 * Hook to fetch a single company's full profile
 * Used on company detail pages - fetches only when companyId is provided
 */
export function useCompanyById(companyId: number | null | undefined) {
  return useQuery<CompanyFull | null>({
    queryKey: ["company", companyId],
    queryFn: () => (companyId ? fetchCompanyById(companyId) : Promise.resolve(null)),
    enabled: !!companyId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

/**
 * Hook to fetch company statistics for dashboard
 */
export function useCompanyStats() {
  return useQuery({
    queryKey: ["companyStats"],
    queryFn: fetchCompanyStatsAggregate,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}
