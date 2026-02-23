import { supabase } from "@/lib/supabase";

export interface HiringRound {
  round_number: number;
  round_name: string;
  round_category: string;
  evaluation_type?: string;
  assessment_mode?: string;
  skill_sets?: Array<{
    skill_set_code: string;
    typical_questions?: string;
  }>;
}

export interface JobRoleDetail {
  opportunity_type: string;
  role_title: string;
  role_category?: string;
  job_description?: string;
  compensation?: string;
  ctc_or_stipend?: number;
  bonus?: string;
  benefits_summary?: string;
  hiring_rounds?: HiringRound[];
}

export interface HiringRolesData {
  company_name: string;
  job_role_details: JobRoleDetail[];
}

/**
 * Fetch hiring rounds and job role details for a specific company by company_id
 * Uses job_role_details_json table, job_role_json column only
 */
export async function fetchHiringRolesByCompanyId(companyId: number): Promise<HiringRolesData | null> {
  const { data, error } = await supabase
    .from("job_role_details_json")
    .select("job_role_json")
    .eq("company_id", companyId)
    .single()
    .returns<{ job_role_json: HiringRolesData }>();

  if (error) {
    console.error(`Error fetching hiring roles for company ${companyId}:`, error);
    return null;
  }

  return data?.job_role_json || null;
}

/**
 * Fetch all hiring roles data across all companies
 * Uses job_role_details_json table, returns array of job_role_json
 */
export async function fetchAllHiringRoles(): Promise<HiringRolesData[]> {
  const { data, error } = await supabase
    .from("job_role_details_json")
    .select("job_role_json")
    .returns<{ job_role_json: HiringRolesData }[]>();

  if (error) {
    console.error("Error fetching all hiring roles:", error);
    return [];
  }

  return data?.map((row) => row.job_role_json) || [];
}
