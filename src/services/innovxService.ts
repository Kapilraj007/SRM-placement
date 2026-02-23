import { supabase } from "@/lib/supabase";

export interface InnovxData {
  innovx_master: {
    industry: string;
    core_business_model: string;
    target_market: string;
  };
  industry_trends?: Array<{
    trend_name: string;
    description?: string;
    impact_score?: string;
  }>;
  emerging_technologies?: Array<{
    technology_name: string;
    maturity_level?: string;
    adoption_timeline?: string;
  }>;
  innovation_tiers?: Record<string, any>;
  [key: string]: any;
}

/**
 * Fetch INNOVX data for a specific company by company_id
 * Uses innovx_json table, json_data column only
 */
export async function fetchInnovxByCompanyId(companyId: number): Promise<InnovxData | null> {
  const { data, error } = await supabase
    .from("innovx_json")
    .select("json_data")
    .eq("company_id", companyId)
    .single()
    .returns<{ json_data: InnovxData }>();

  if (error) {
    console.error(`Error fetching INNOVX data for company ${companyId}:`, error);
    return null;
  }

  return data?.json_data || null;
}

/**
 * Fetch all INNOVX data across all companies
 * Uses innovx_json table, returns array of json_data
 */
export async function fetchAllInnovx(): Promise<InnovxData[]> {
  const { data, error } = await supabase
    .from("innovx_json")
    .select("json_data")
    .returns<{ json_data: InnovxData }[]>();

  if (error) {
    console.error("Error fetching all INNOVX data:", error);
    return [];
  }

  return data?.map((row) => row.json_data) || [];
}
