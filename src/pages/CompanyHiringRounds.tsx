import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useCompanies } from "@/hooks/useCompanies";
import { useHiringRolesByCompanyId } from "@/hooks/useHiringRoles";
import { CompanyLogo } from "@/components/CompanySearch";
import { CategoryBadge } from "@/components/CategoryBadge";
import {
  MapPin,
  Calendar,
  Users,
  Brain,
  ListChecks,
  Lightbulb,
  Code,
  MessageSquare,
  Cpu,
  Monitor,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CompanyShort } from "@/services/companiesService";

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
  Interview: MessageSquare,
  Hackathon: Cpu,
  Assessment: Monitor,
};

function splitQuestions(raw?: string): string[] {
  if (!raw) {
    return [];
  }

  return raw
    .split(/;|\n/)
    .map((question) => question.trim())
    .filter(Boolean);
}

export default function CompanyHiringRounds() {
  const { id } = useParams();
  const companyId = Number(id);
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);

  const { data: companies = [] } = useCompanies();
  const company = companies.find((c) => c.company_id === companyId);

  const { data: hiringData, isLoading, error } = useHiringRolesByCompanyId(companyId);
  const roles = hiringData?.job_role_details ?? [];

  useEffect(() => {
    setSelectedRoleIndex(0);
  }, [companyId, roles.length]);

  const safeRoleIndex = Math.min(selectedRoleIndex, Math.max(roles.length - 1, 0));
  const selectedRole = roles[safeRoleIndex];

  if (!company) {
    return <div className="p-10 text-center text-muted-foreground">Company not found.</div>;
  }

  return (
    <div className="animate-fade-in">
      <CompanySubHeader company={company} active="process" />

      <div className="max-w-5xl mx-auto px-6 lg:px-10 py-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Hiring Rounds</h2>
        <p className="text-base text-muted-foreground mb-8">Role-wise selection process and round details</p>

        {error && (
          <div className="text-center py-16 text-destructive">
            <p>Failed to load hiring rounds. Please check your Supabase connection.</p>
          </div>
        )}

        {isLoading && (
          <div className="text-center py-16 text-muted-foreground">Loading hiring rounds...</div>
        )}

        {!isLoading && !error && roles.length > 0 && (
          <>
            <div className="mb-6 rounded-xl border border-border bg-muted/30 p-4">
              <h3 className="text-base font-semibold text-foreground">Role-Wise View</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Select a role to inspect its full hiring journey and expected skills.
              </p>
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {roles.map((role, index) => (
                  <button
                    key={`${role.role_title}-${index}`}
                    onClick={() => setSelectedRoleIndex(index)}
                    className={cn(
                      "shrink-0 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                      index === safeRoleIndex
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-foreground border-border hover:border-primary/50",
                    )}
                  >
                    {role.role_title}
                  </button>
                ))}
              </div>
            </div>

            {selectedRole && (
              <div className="mb-8 p-5 rounded-xl bg-card border border-border">
                <h3 className="text-xl font-semibold text-foreground">{selectedRole.role_title}</h3>
                {selectedRole.job_description && (
                  <p className="text-base text-muted-foreground mt-2 leading-relaxed">
                    {selectedRole.job_description}
                  </p>
                )}
                <div className="flex flex-wrap gap-3 mt-4 text-sm text-muted-foreground">
                  {selectedRole.ctc_or_stipend && (
                    <span className="px-2.5 py-1 rounded-md bg-muted">CTC: ₹{(selectedRole.ctc_or_stipend / 100000).toFixed(1)}L</span>
                  )}
                  {selectedRole.opportunity_type && (
                    <span className="px-2.5 py-1 rounded-md bg-muted">{selectedRole.opportunity_type}</span>
                  )}
                  {selectedRole.role_category && (
                    <span className="px-2.5 py-1 rounded-md bg-muted">{selectedRole.role_category}</span>
                  )}
                </div>
              </div>
            )}

            {selectedRole?.hiring_rounds && selectedRole.hiring_rounds.length > 0 ? (
              <div className="relative pl-8">
                <div className="absolute left-3.5 top-0 bottom-0 w-px bg-border" />

                {selectedRole.hiring_rounds.map((round, index) => {
                  const Icon = roundIcons[round.round_category] || MessageSquare;

                  return (
                    <div key={`${round.round_name}-${index}`} className="relative mb-8 last:mb-0">
                      <div className="absolute -left-8 top-0 w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                        <Icon className="h-3.5 w-3.5 text-primary-foreground" />
                      </div>

                      <div className="rounded-xl border border-border bg-card p-5 ml-2">
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                          <span className="text-sm font-bold text-primary">Round {round.round_number}</span>
                          <h4 className="font-semibold text-foreground text-lg">{round.round_name}</h4>
                          {round.assessment_mode && (
                            <span className="px-2.5 py-1 bg-muted rounded text-sm text-muted-foreground">
                              {round.assessment_mode}
                            </span>
                          )}
                          {round.evaluation_type && (
                            <span className="px-2.5 py-1 bg-muted rounded text-sm text-muted-foreground">
                              {round.evaluation_type}
                            </span>
                          )}
                        </div>

                        <div className="space-y-4">
                          {round.skill_sets?.map((skill, skillIndex) => {
                            const questions = splitQuestions(skill.typical_questions);

                            return (
                              <div key={`${skill.skill_set_code}-${skillIndex}`} className="space-y-2">
                                <h5 className="text-base font-semibold text-foreground flex items-center gap-2">
                                  <Brain className="h-4 w-4 text-primary" />
                                  {SKILL_SET_LABELS[skill.skill_set_code] || skill.skill_set_code}
                                </h5>

                                {questions.length > 0 ? (
                                  <div className="flex flex-wrap gap-2">
                                    {questions.map((question, questionIndex) => (
                                      <span
                                        key={`${question}-${questionIndex}`}
                                        className="px-3 py-1.5 bg-muted rounded-lg text-sm text-foreground leading-relaxed"
                                      >
                                        {question}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-sm text-muted-foreground">No sample questions available.</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No rounds available for this role.
              </div>
            )}
          </>
        )}

        {!isLoading && !error && roles.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            No hiring rounds data available for this company.
          </div>
        )}
      </div>
    </div>
  );
}

export function CompanySubHeader({
  company,
  active,
}: {
  company: CompanyShort;
  active: string;
}) {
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
            <Link to={`/companies/${id}`} className="text-xl font-bold text-foreground hover:text-primary transition-colors">
              {company.name}
            </Link>
            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5 flex-wrap">
              {company.headquarters_address && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {company.headquarters_address}
                </span>
              )}
              {company.incorporation_year && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Est. {company.incorporation_year}
                </span>
              )}
              {company.employee_size && (
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {company.employee_size}
                </span>
              )}
            </div>
          </div>
          <CategoryBadge category={company.category} className="ml-auto hidden sm:inline-flex" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 lg:px-10 flex gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.path}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap",
              active === tab.key
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted",
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
