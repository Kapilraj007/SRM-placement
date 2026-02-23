import { useParams, Link } from "react-router-dom";
import { useCompanies } from "@/hooks/useCompanies";
import { useHiringRolesByCompanyId } from "@/hooks/useHiringRoles";
import { CompanyLogo } from "@/components/CompanySearch";
import { CategoryBadge } from "@/components/CategoryBadge";
import { MapPin, Calendar, Users, Brain, ListChecks, Lightbulb, Code, MessageSquare, Cpu, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

const SKILL_SET_LABELS: Record<string, string> = {
  COD: "Coding",
  DSA: "Data Structures & Algorithms",
  APTI: "Aptitude",
  COMM: "Communication",
  OOD: "Object-Oriented Design",
  AINE: "AI & NLP Engineering",
  SQL: "SQL & Databases",
  SYSD: "System Design",
  DEVOPS: "DevOps",
  SWE: "Software Engineering",
  NETW: "Networking",
  OS: "Operating Systems",
};

const roundIcons: Record<string, typeof Code> = {
  "Coding Test": Code,
  "Interview": MessageSquare,
  "Hackathon": Cpu,
  "Assessment": Monitor,
};

export default function CompanyHiringRounds() {
  const { id } = useParams();
  const companyId = Number(id);
  
  // Fetch short data for header
  const { data: companies = [] } = useCompanies();
  const company = companies.find((c) => c.company_id === companyId);
  
  // Fetch hiring roles data
  const { data: hiringData, isLoading, error } = useHiringRolesByCompanyId(companyId);

  if (!company) return <div className="p-10 text-center text-muted-foreground">Company not found.</div>;

  return (
    <div className="animate-fade-in">
      <CompanySubHeader company={company} active="process" />

      <div className="max-w-4xl mx-auto px-6 lg:px-10 py-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Hiring Rounds</h2>
        <p className="text-muted-foreground mb-8">Step-by-step selection process</p>

        {error && (
          <div className="text-center py-16 text-destructive">
            <p>Failed to load hiring rounds. Please check your Supabase connection.</p>
          </div>
        )}

        {isLoading && (
          <div className="text-center py-16 text-muted-foreground">
            Loading hiring rounds...
          </div>
        )}

        {hiringData?.job_role_details ? (
          hiringData.job_role_details.map((role, ri) => (
            <div key={ri} className="mb-12">
              <div className="mb-6 p-4 rounded-xl bg-muted/50 border border-border">
                <h3 className="font-semibold text-foreground">{role.role_title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{role.job_description?.slice(0, 150)}</p>
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                  {role.ctc_or_stipend && <span>CTC: ₹{(role.ctc_or_stipend / 100000).toFixed(1)}L</span>}
                  {role.opportunity_type && <span>{role.opportunity_type}</span>}
                  {role.role_category && <span>{role.role_category}</span>}
                </div>
              </div>

              {/* Timeline */}
              <div className="relative pl-8">
                <div className="absolute left-3.5 top-0 bottom-0 w-px bg-border" />
                {role.hiring_rounds?.map((round, i) => {
                  const Icon = roundIcons[round.round_category] || MessageSquare;
                  return (
                    <div key={i} className="relative mb-8 last:mb-0">
                      <div className="absolute -left-8 top-0 w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                        <Icon className="h-3.5 w-3.5 text-primary-foreground" />
                      </div>
                      <div className="rounded-xl border border-border bg-card p-5 ml-2">
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                          <span className="text-xs font-bold text-primary">Round {round.round_number}</span>
                          <h4 className="font-semibold text-foreground">{round.round_name}</h4>
                          {round.assessment_mode && <span className="px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground">{round.assessment_mode}</span>}
                          {round.evaluation_type && <span className="px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground">{round.evaluation_type}</span>}
                        </div>

                        <div className="space-y-4">
                          {round.skill_sets?.map((skill, si) => (
                            <div key={si} className="space-y-2">
                              <h5 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                <Brain className="h-3.5 w-3.5 text-primary" />
                                {SKILL_SET_LABELS[skill.skill_set_code] || skill.skill_set_code}
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {skill.typical_questions
                                  ?.split(";")
                                  .map((q, qi) => (
                                    <span key={qi} className="px-3 py-1.5 bg-muted rounded-lg text-xs text-foreground leading-relaxed">
                                      "{q.trim()}"
                                    </span>
                                  ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        ) : !isLoading && !error ? (
          <div className="text-center py-16 text-muted-foreground">
            No hiring rounds data available for this company.
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function CompanySubHeader({ company, active }: { company: any; active: string }) {
  const { id } = useParams();
  const tabs = [
    { key: "skills", label: "Hiring Skill Sets", icon: Brain, path: `/companies/${id}/skills` },
    { key: "process", label: "Hiring Rounds", icon: ListChecks, path: `/companies/${id}/process` },
    { key: "innovx", label: "INNOVX", icon: Lightbulb, path: `/companies/${id}/innovx` },
  ];

  return (
    <div className="sticky top-0 z-20 bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4">
        <div className="flex items-center gap-4">
          <Link to={`/companies/${id}`}>
            <CompanyLogo name={company.short_name} url={company.logo_url} size="md" />
          </Link>
          <div>
            <Link to={`/companies/${id}`} className="text-lg font-bold text-foreground hover:text-primary transition-colors">
              {company.name}
            </Link>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
              {company.headquarters_address && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{company.headquarters_address}</span>}
              {company.incorporation_year && <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />Est. {company.incorporation_year}</span>}
              {company.employee_size && <span className="flex items-center gap-1"><Users className="h-3 w-3" />{company.employee_size}</span>}
            </div>
          </div>
          <CategoryBadge category={company.category} className="ml-auto hidden sm:inline-flex" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex gap-1">
        {tabs.map((t) => (
          <Link
            key={t.key}
            to={t.path}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors",
              active === t.key
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
