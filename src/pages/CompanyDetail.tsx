import { useParams, useNavigate, Link } from "react-router-dom";
import { useCompanies, useCompanyById } from "@/hooks/useCompanies";
import { CompanyLogo } from "@/components/CompanySearch";
import { CategoryBadge } from "@/components/CategoryBadge";
import { MapPin, Calendar, Users, Brain, ListChecks, Lightbulb, ExternalLink, Globe, Target, Shield, TrendingUp, Award, Briefcase } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

// Map keys to display sections
const sectionConfig: { key: string; label: string; icon: typeof Globe }[] = [
  { key: "overview", label: "Overview", icon: Globe },
  { key: "business", label: "Business Model", icon: Briefcase },
  { key: "market", label: "Industry & Market", icon: TrendingUp },
  { key: "technology", label: "Technology", icon: Brain },
  { key: "culture", label: "Culture & Values", icon: Shield },
  { key: "financials", label: "Financial Highlights", icon: TrendingUp },
  { key: "leadership", label: "Leadership", icon: Award },
];

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const companyId = Number(id);
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch short data for header
  const { data: companies = [] } = useCompanies();
  const company = companies.find((c) => c.company_id === companyId);

  // Fetch full data lazily when companyId is available
  const { data: fullData, isLoading: isLoadingFull, error: errorFull } = useCompanyById(companyId);

  if (!company) {
    return (
      <div className="p-10 text-center text-muted-foreground">
        Company not found. <button onClick={() => navigate("/companies")} className="text-primary underline">Go back</button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <CompanyLogo name={company.short_name} url={company.logo_url} size="lg" />
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-foreground">{company.name}</h1>
                  <CategoryBadge category={company.category} />
                </div>
                <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground flex-wrap">
                  {company.headquarters_address && (
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{company.headquarters_address}</span>
                  )}
                  {company.incorporation_year && (
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />Est. {company.incorporation_year}</span>
                  )}
                  {company.employee_size && (
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{company.employee_size}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Link to={`/companies/${id}/skills`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">
                <Brain className="h-4 w-4" /> Skill Sets
              </Link>
              <Link to={`/companies/${id}/process`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">
                <ListChecks className="h-4 w-4" /> Hiring Rounds
              </Link>
              <Link to={`/companies/${id}/innovx`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">
                <Lightbulb className="h-4 w-4" /> INNOVX
              </Link>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex gap-1 overflow-x-auto border-b-0">
            {sectionConfig.map((s) => (
              <button
                key={s.key}
                onClick={() => setActiveTab(s.key)}
                className={cn(
                  "px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap",
                  activeTab === s.key
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8">
        {isLoadingFull ? (
          <div className="text-center py-16 text-muted-foreground">
            Loading company details...
          </div>
        ) : errorFull ? (
          <div className="text-center py-16 text-destructive">
            <p>Failed to load company details. Please check your Supabase connection.</p>
          </div>
        ) : fullData ? (
          <TabContent tab={activeTab} data={fullData} />
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <p>No detailed company data available for this company.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TabContent({ tab, data }: { tab: string; data: any }) {
  switch (tab) {
    case "overview":
      return (
        <div className="grid gap-6 md:grid-cols-2 animate-fade-in">
          <MetricCard label="Overview" value={data.overview_text} type="text" />
          <MetricCard label="Core Value Proposition" value={data.core_value_proposition} type="chips" />
          <MetricCard label="Vision" value={data.vision_statement} type="text" />
          <MetricCard label="Mission" value={data.mission_statement} type="text" />
          <MetricCard label="Core Values" value={data.core_values} type="chips" />
          <MetricCard label="Unique Differentiators" value={data.unique_differentiators} type="chips" />
        </div>
      );
    case "business":
      return (
        <div className="grid gap-6 md:grid-cols-2 animate-fade-in">
          <MetricCard label="Nature" value={data.nature_of_company} type="badge" />
          <MetricCard label="Offerings" value={data.offerings_description} type="chips" />
          <MetricCard label="Focus Sectors" value={data.focus_sectors} type="chips" />
          <MetricCard label="Top Customers" value={data.top_customers} type="chips" />
          <MetricCard label="Pain Points Addressed" value={data.pain_points_addressed} type="chips" />
          <MetricCard label="Operating Countries" value={data.operating_countries} type="chips" />
        </div>
      );
    case "market":
      return (
        <div className="grid gap-6 md:grid-cols-2 animate-fade-in">
          <MetricCard label="Key Competitors" value={data.key_competitors} type="chips" />
          <MetricCard label="Competitive Advantages" value={data.competitive_advantages} type="chips" />
          <MetricCard label="Market Share" value={data.market_share_percentage} type="badge" />
          <MetricCard label="Weaknesses / Gaps" value={data.weaknesses_gaps} type="chips" />
          <MetricCard label="Key Challenges" value={data.key_challenges_needs} type="chips" />
          <MetricCard label="Benchmark vs Peers" value={data.benchmark_vs_peers} type="text" />
        </div>
      );
    case "technology":
      return (
        <div className="grid gap-6 md:grid-cols-2 animate-fade-in">
          <MetricCard label="Tech Stack" value={data.tech_stack} type="chips" />
          <MetricCard label="AI/ML Adoption" value={data.ai_ml_adoption_level} type="text" />
          <MetricCard label="Technology Partners" value={data.technology_partners} type="chips" />
          <MetricCard label="R&D Investment" value={data.r_and_d_investment} type="badge" />
          <MetricCard label="Intellectual Property" value={data.intellectual_property} type="chips" />
          <MetricCard label="Cybersecurity" value={data.cybersecurity_posture} type="chips" />
        </div>
      );
    case "culture":
      return (
        <div className="grid gap-6 md:grid-cols-2 animate-fade-in">
          <MetricCard label="Remote Policy" value={data.remote_policy_details} type="badge" />
          <MetricCard label="Diversity" value={data.diversity_metrics} type="text" />
          <MetricCard label="Training Spend" value={data.training_spend} type="badge" />
          <MetricCard label="Core Values" value={data.core_values} type="chips" />
          <MetricCard label="Awards" value={data.awards_recognitions} type="chips" />
          <MetricCard label="Brand Sentiment" value={data.brand_sentiment_score} type="text" />
        </div>
      );
    case "financials":
      return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-fade-in">
          <MetricCard label="Annual Revenue" value={data.annual_revenue} type="highlight" />
          <MetricCard label="Annual Profit" value={data.annual_profit} type="highlight" />
          <MetricCard label="Valuation" value={data.valuation} type="highlight" />
          <MetricCard label="Revenue Mix" value={data.revenue_mix} type="chips" />
          <MetricCard label="Profitability" value={data.profitability_status} type="badge" />
          <MetricCard label="Key Investors" value={data.key_investors} type="chips" />
          <MetricCard label="YoY Growth" value={typeof data.yoy_growth_rate === 'number' ? `${(data.yoy_growth_rate * 100).toFixed(1)}%` : data.yoy_growth_rate} type="highlight" />
        </div>
      );
    case "leadership":
      return (
        <div className="grid gap-6 md:grid-cols-2 animate-fade-in">
          <MetricCard label="CEO" value={data.ceo_name} type="badge" />
          <MetricCard label="Key Leaders" value={data.key_leaders} type="chips" />
          <LinkCard label="Website" url={data.website_url} />
          <LinkCard label="LinkedIn" url={data.linkedin_url} />
          <LinkCard label="Twitter" url={data.twitter_handle ? `https://twitter.com/${data.twitter_handle.replace('@', '')}` : undefined} />
          <MetricCard label="Event Participation" value={data.event_participation} type="chips" />
        </div>
      );
    default:
      return null;
  }
}

function MetricCard({ label, value, type }: { label: string; value: any; type: "text" | "chips" | "badge" | "highlight" }) {
  if (!value) return null;

  const chips = type === "chips" ? String(value).split(";").map(s => s.trim()).filter(Boolean) : [];

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</h3>
      {type === "text" && <p className="text-sm text-foreground leading-relaxed">{value}</p>}
      {type === "badge" && <span className="inline-flex px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold">{value}</span>}
      {type === "highlight" && <p className="text-2xl font-bold text-foreground">{value}</p>}
      {type === "chips" && (
        <div className="flex flex-wrap gap-2">
          {chips.map((chip, i) => (
            <span key={i} className="px-2.5 py-1 bg-muted rounded-lg text-xs font-medium text-foreground">{chip}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function LinkCard({ label, url }: { label: string; url?: string }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-xl border border-border bg-card p-5 flex items-center gap-3 hover:bg-muted/50 transition-colors"
    >
      <ExternalLink className="h-5 w-5 text-primary" />
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</h3>
        <p className="text-sm text-primary font-medium truncate">{url}</p>
      </div>
    </a>
  );
}
