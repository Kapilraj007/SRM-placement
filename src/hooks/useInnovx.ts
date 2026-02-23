import { useQuery } from "@tanstack/react-query";
import {
  fetchInnovxByCompanyId,
  fetchAllInnovx,
  type InnovxData,
} from "@/services/innovxService";

/**
 * Hook to fetch INNOVX data for a specific company
 * Used on company INNOVX pages
 */
export function useInnovxByCompanyId(companyId: number | null | undefined) {
  return useQuery<InnovxData | null>({
    queryKey: ["innovx", companyId],
    queryFn: () => (companyId ? fetchInnovxByCompanyId(companyId) : Promise.resolve(null)),
    enabled: !!companyId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
  });
}

/**
 * Hook to fetch all INNOVX data across all companies
 */
export function useAllInnovx() {
  return useQuery({
    queryKey: ["innovx-all"],
    queryFn: fetchAllInnovx,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}
