import { useQuery } from "@tanstack/react-query";
import {
  fetchHiringRolesByCompanyId,
  fetchAllHiringRoles,
  type HiringRolesData,
} from "@/services/hiringRoundsService";

/**
 * Hook to fetch hiring rounds and job role details for a specific company
 * Used on hiring rounds and skill sets pages
 */
export function useHiringRolesByCompanyId(companyId: number | null | undefined) {
  return useQuery<HiringRolesData | null>({
    queryKey: ["hiringRoles", companyId],
    queryFn: () =>
      companyId ? fetchHiringRolesByCompanyId(companyId) : Promise.resolve(null),
    enabled: !!companyId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

/**
 * Hook to fetch all hiring roles data across all companies
 */
export function useAllHiringRoles() {
  return useQuery({
    queryKey: ["hiringRoles-all"],
    queryFn: fetchAllHiringRoles,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}
