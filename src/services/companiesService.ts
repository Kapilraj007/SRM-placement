import { supabase } from "@/lib/supabase";

export interface CompanyShort {
  company_id: number;
  name: string;
  short_name: string;
  logo_url: string;
  category: "Marquee" | "SuperDream" | "Dream" | "Regular";
  nature_of_company?: string;
  headquarters_address?: string;
  employee_size?: string;
  incorporation_year?: number;
  yoy_growth_rate?: string;
}

export interface CompanyFull extends CompanyShort {
  overview_text?: string;
  operating_countries?: string;
  office_count?: string;
  office_locations?: string;
  hiring_velocity?: string;
  employee_turnover?: string;
  avg_retention_tenure?: string;
  pain_points_addressed?: string;
  focus_sectors?: string;
  offerings_description?: string;
  top_customers?: string;
  core_value_proposition?: string;
  vision_statement?: string;
  mission_statement?: string;
  core_values?: string;
  unique_differentiators?: string;
  competitive_advantages?: string;
  weaknesses_gaps?: string;
  key_challenges_needs?: string;
  key_competitors?: string;
  technology_partners?: string;
  history_timeline?: string;
  recent_news?: string;
  website_url?: string;
  website_quality?: string;
  website_rating?: string | null;
  website_traffic_rank?: string;
  social_media_followers?: number;
  glassdoor_rating?: number;
  indeed_rating?: number;
  google_rating?: number;
  linkedin_url?: string;
  twitter_handle?: string;
  facebook_url?: string;
  instagram_url?: string;
  ceo_name?: string;
  ceo_linkedin_url?: string;
  key_leaders?: string;
  warm_intro_pathways?: string;
  decision_maker_access?: string;
  primary_contact_email?: string;
  primary_phone_number?: string;
  contact_person_name?: string;
  contact_person_title?: string;
  contact_person_email?: string;
  contact_person_phone?: string;
  awards_recognitions?: string;
  brand_sentiment_score?: string;
  event_participation?: string;
  regulatory_status?: string;
  legal_issues?: string;
  annual_revenue?: string;
  annual_profit?: string;
  revenue_mix?: string;
  valuation?: string;
  profitability_status?: string;
  market_share_percentage?: string;
  key_investors?: string;
  recent_funding_rounds?: string;
  total_capital_raised?: string;
  esg_ratings?: string;
  sales_motion?: string;
  customer_acquisition_cost?: string;
  customer_lifetime_value?: string;
  cac_ltv_ratio?: string;
  churn_rate?: string;
  net_promoter_score?: number;
  customer_concentration_risk?: string;
  burn_rate?: string;
  runway_months?: string;
  burn_multiplier?: string;
  intellectual_property?: string;
  r_and_d_investment?: string;
  ai_ml_adoption_level?: string;
  tech_stack?: string;
  cybersecurity_posture?: string;
  supply_chain_dependencies?: string;
  geopolitical_risks?: string;
  macro_risks?: string;
  diversity_metrics?: string;
  remote_policy_details?: string;
  training_spend?: string;
  partnership_ecosystem?: string;
  exit_strategy_history?: string;
  carbon_footprint?: string;
  ethical_sourcing?: string;
  benchmark_vs_peers?: string;
  future_projections?: string;
  strategic_priorities?: string;
}

/**
 * Fetch all companies with short_json data for list/card views
 * Uses companies_json table, short_json column only
 */
export async function fetchAllCompanies(): Promise<CompanyShort[]> {
  const { data, error } = await supabase
    .from("companies_json")
    .select("short_json")
    .returns<{ short_json: CompanyShort }[]>();

  if (error) {
    console.error("Error fetching companies:", error);
    return [];
  }

  return data?.map((row) => row.short_json) || [];
}

/**
 * Fetch a single company with full data by company_id
 * Uses companies_json table, full_json column only
 * This should be called lazily on navigation to detail page
 */
export async function fetchCompanyById(companyId: number): Promise<CompanyFull | null> {
  const { data, error } = await supabase
    .from("companies_json")
    .select("full_json")
    .eq("company_id", companyId)
    .single()
    .returns<{ full_json: CompanyFull }>();

  if (error) {
    console.error(`Error fetching company ${companyId}:`, error);
    return null;
  }

  return data?.full_json || null;
}

/**
 * Get category counts for dashboard
 * Aggregates short_json data by category
 */
export async function fetchCompanyStatsAggregate(): Promise<{
  total: number;
  Marquee: number;
  SuperDream: number;
  Dream: number;
  Regular: number;
}> {
  const companies = await fetchAllCompanies();

  const counts = {
    total: companies.length,
    Marquee: companies.filter((c) => c.category === "Marquee").length,
    SuperDream: companies.filter((c) => c.category === "SuperDream").length,
    Dream: companies.filter((c) => c.category === "Dream").length,
    Regular: companies.filter((c) => c.category === "Regular").length,
  };

  return counts;
}
