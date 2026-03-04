import { useParams } from "react-router-dom";
import { useState } from "react";
import { useCompanies } from "@/hooks/useCompanies";
import { useInnovxByCompanyId } from "@/hooks/useInnovx";
import { CompanySubHeader } from "./CompanyHiringRounds";
import { TrendingUp, Target, Users, Lightbulb, Rocket, Zap, Shield, Globe, ChevronDown, ChevronRight, Code2, Briefcase, TrendingDown, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const tierConfig = {
  "Tier 1": { label: "Foundational Innovation", color: "border-dream", icon: Lightbulb },
  "Tier 2": { label: "Advanced Innovation", color: "border-super-dream", icon: Rocket },
  "Tier 3": { label: "Breakthrough / Research", color: "border-marquee", icon: Zap },
};

const importanceColors: Record<string, string> = {
  Critical: "bg-destructive/10 text-destructive border border-destructive/30",
  High: "bg-warning/10 text-warning border border-warning/30",
  Medium: "bg-primary/10 text-primary border border-primary/30",
  Low: "bg-muted/50 text-muted-foreground border border-muted",
};

const threatColors: Record<string, string> = {
  High: "bg-destructive/10 text-destructive border border-destructive/30",
  Medium: "bg-warning/10 text-warning border border-warning/30",
  Low: "bg-muted/50 text-muted-foreground border border-muted",
};

export default function CompanyInnovx() {
  const { id } = useParams();
  const companyId = Number(id);
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

  // Fetch short data for header
  const { data: companies = [] } = useCompanies();
  const company = companies.find((c) => c.company_id === companyId);

  // Fetch INNOVX data
  const { data: innovxData, isLoading, error } = useInnovxByCompanyId(companyId);

  if (!company) return <div className="p-10 text-center text-muted-foreground">Company not found.</div>;

  const toggleProject = (projectId: string) => {
    const newSet = new Set(expandedProjects);
    if (newSet.has(projectId)) {
      newSet.delete(projectId);
    } else {
      newSet.add(projectId);
    }
    setExpandedProjects(newSet);
  };

  return (
    <div className="animate-fade-in">
      <CompanySubHeader company={company} active="innovx" />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 space-y-12">
        {error && (
          <div className="text-center py-16 text-destructive">
            <p>Failed to load INNOVX data. Please check your Supabase connection.</p>
          </div>
        )}

        {isLoading && (
          <div className="text-center py-16 text-muted-foreground">
            Loading INNOVX data...
          </div>
        )}

        {innovxData ? (
          <>
            {/* Master Info */}
            <div className="rounded-xl border border-border bg-card p-6 space-y-4">
              <div className="flex flex-wrap gap-3">
                <InfoChip icon={Globe} label="Industry" value={innovxData.innovx_master.industry} />
                <InfoChip icon={Target} label="Sub-Industry" value={innovxData.innovx_master.sub_industry || "Not specified"} />
                <InfoChip icon={Users} label="Market" value={innovxData.innovx_master.target_market} />
                <InfoChip icon={Briefcase} label="Geographic Focus" value={innovxData.innovx_master.geographic_focus || "Global"} />
              </div>
              {innovxData.innovx_master.core_business_model && (
                <div className="border-t border-border pt-4">
                  <p className="text-sm text-muted-foreground font-semibold">Core Business Model</p>
                  <p className="text-sm text-foreground mt-2 leading-relaxed">{innovxData.innovx_master.core_business_model}</p>
                </div>
              )}
            </div>

            {/* Industry Trends */}
            {innovxData.industry_trends && innovxData.industry_trends.length > 0 && (
              <Section title="Industry Trends" subtitle="Key market movements shaping the industry">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {innovxData.industry_trends.map((trend, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3 card-elevated hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-foreground text-base leading-tight flex-1">{trend.trend_name}</h4>
                        {trend.strategic_importance && (
                          <span className={cn("px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap", importanceColors[trend.strategic_importance])}>
                            {trend.strategic_importance}
                          </span>
                        )}
                      </div>
                      
                      {trend.trend_description && (
                        <p className="text-sm text-muted-foreground leading-relaxed">{trend.trend_description}</p>
                      )}
                      
                      {trend.time_horizon_years && (
                        <p className="text-sm text-muted-foreground">
                          <strong>Timeline:</strong> {trend.time_horizon_years} years
                        </p>
                      )}
                      
                      {trend.trend_drivers && trend.trend_drivers.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-foreground mb-2">Drivers:</p>
                          <div className="flex flex-wrap gap-1">
                            {trend.trend_drivers.map((driver, j) => (
                              <span key={j} className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">{driver}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {trend.impact_areas && trend.impact_areas.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-foreground mb-2">Impact Areas:</p>
                          <div className="flex flex-wrap gap-1">
                            {trend.impact_areas.map((area, j) => (
                              <span key={j} className="px-2 py-1 bg-muted rounded text-xs text-muted-foreground">{area}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Innovation Projects */}
            {innovxData.innovx_projects && innovxData.innovx_projects.length > 0 && (
              <Section title="Innovation Projects" subtitle="Strategic initiatives across tiers">
                {(["Tier 1", "Tier 2", "Tier 3"] as const).map((tier) => {
                  const tierProjects = innovxData.innovx_projects.filter((p) => p.tier_level === tier);
                  if (tierProjects.length === 0) return null;

                  const tierConfig = {
                    "Tier 1": { label: "Foundational Innovation", color: "border-dream/50 bg-dream/5", bgColor: "bg-dream/5" },
                    "Tier 2": { label: "Advanced Innovation", color: "border-super-dream/50 bg-super-dream/5", bgColor: "bg-super-dream/5" },
                    "Tier 3": { label: "Breakthrough / Research", color: "border-marquee/50 bg-marquee/5", bgColor: "bg-marquee/5" },
                  };

                  return (
                    <div key={tier} className="space-y-4">
                      <div className={cn("rounded-lg border-2 p-4", tierConfig[tier].color)}>
                        <h3 className="text-lg font-bold text-foreground mb-4">{tierConfig[tier].label}</h3>
                        
                        <div className="space-y-3">
                          {tierProjects.map((project, idx) => (
                            <Collapsible
                              key={`${tier}-${idx}`}
                              open={expandedProjects.has(`${tier}-${idx}`)}
                              onOpenChange={() => toggleProject(`${tier}-${idx}`)}
                            >
                              <div className="rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors">
                                <CollapsibleTrigger className="w-full px-4 py-4 flex items-start justify-between gap-4 hover:bg-muted/30 transition-colors">
                                  <div className="flex-1 text-left space-y-1">
                                    <h4 className="font-semibold text-foreground flex items-center gap-2">
                                      <Code2 className="h-4 w-4 text-primary shrink-0" />
                                      {project.project_name}
                                    </h4>
                                    <p className="text-sm text-muted-foreground">{project.problem_statement}</p>
                                  </div>
                                  <ChevronDown className={cn("h-5 w-5 text-muted-foreground shrink-0 transition-transform", expandedProjects.has(`${tier}-${idx}`) && "rotate-180")} />
                                </CollapsibleTrigger>

                                <CollapsibleContent className="px-4 pb-4 pt-0 border-t border-border/50 space-y-4">
                                  {/* Business Value */}
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-sm font-semibold text-muted-foreground mb-1">Business Value</p>
                                      <p className="text-sm text-foreground">{project.business_value}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm font-semibold text-muted-foreground mb-1">Target Users</p>
                                      <p className="text-sm text-foreground">{project.target_users}</p>
                                    </div>
                                  </div>

                                  {/* Use Cases */}
                                  <div>
                                    <p className="text-sm font-semibold text-muted-foreground mb-2">Use Cases</p>
                                    <div className="flex flex-wrap gap-2">
                                      <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">{project.primary_use_case}</span>
                                      {project.secondary_use_cases && project.secondary_use_cases.map((useCase, j) => (
                                        <span key={j} className="px-3 py-1 bg-muted rounded-full text-sm text-muted-foreground">{useCase}</span>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Technologies */}
                                  <div className="grid grid-cols-2 gap-4">
                                    {project.ai_ml_technologies && project.ai_ml_technologies.length > 0 && (
                                      <div>
                                        <p className="text-sm font-semibold text-muted-foreground mb-2">AI/ML Tech</p>
                                        <div className="space-y-1">
                                          {project.ai_ml_technologies.map((tech, j) => (
                                            <span key={j} className="text-sm text-foreground flex items-center gap-1">
                                              <span className="h-1.5 w-1.5 bg-primary rounded-full"></span>{tech}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {project.backend_technologies && project.backend_technologies.length > 0 && (
                                      <div>
                                        <p className="text-sm font-semibold text-muted-foreground mb-2">Backend</p>
                                        <div className="space-y-1">
                                          {project.backend_technologies.map((tech, j) => (
                                            <span key={j} className="text-sm text-foreground flex items-center gap-1">
                                              <span className="h-1.5 w-1.5 bg-primary rounded-full"></span>{tech}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Frontend & Infrastructure */}
                                  <div className="grid grid-cols-2 gap-4">
                                    {project.frontend_technologies && project.frontend_technologies.length > 0 && (
                                      <div>
                                        <p className="text-sm font-semibold text-muted-foreground mb-2">Frontend</p>
                                        <div className="space-y-1">
                                          {project.frontend_technologies.map((tech, j) => (
                                            <span key={j} className="text-sm text-foreground flex items-center gap-1">
                                              <span className="h-1.5 w-1.5 bg-primary rounded-full"></span>{tech}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {project.infrastructure_cloud && (
                                      <div>
                                        <p className="text-sm font-semibold text-muted-foreground mb-2">Infrastructure</p>
                                        <p className="text-sm text-foreground">{project.infrastructure_cloud}</p>
                                      </div>
                                    )}
                                  </div>

                                  {/* Success Metrics & Security */}
                                  <div className="grid grid-cols-2 gap-4">
                                    {project.success_metrics && project.success_metrics.length > 0 && (
                                      <div>
                                        <p className="text-sm font-semibold text-muted-foreground mb-2">Metrics</p>
                                        <div className="space-y-1">
                                          {project.success_metrics.map((metric, j) => (
                                            <span key={j} className="text-sm text-foreground flex items-center gap-1">
                                              <TrendingUp className="h-3 w-3 text-primary" />{metric}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    
                                    {project.security_compliance && (
                                      <div>
                                        <p className="text-sm font-semibold text-muted-foreground mb-2">Compliance</p>
                                        <p className="text-sm text-foreground">{project.security_compliance}</p>
                                      </div>
                                    )}
                                  </div>

                                  {/* Scenario */}
                                  {project.scenario_description && (
                                    <div className="bg-muted/50 rounded p-3">
                                      <p className="text-sm font-semibold text-muted-foreground mb-1">Scenario</p>
                                      <p className="text-sm text-foreground italic">{project.scenario_description}</p>
                                    </div>
                                  )}
                                </CollapsibleContent>
                              </div>
                            </Collapsible>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </Section>
            )}

            {/* Strategic Pillars */}
            {innovxData.strategic_pillars && innovxData.strategic_pillars.length > 0 && (
              <Section title="Strategic Pillars" subtitle="Core focus areas for future growth">
                <div className="grid gap-4 sm:grid-cols-2">
                  {innovxData.strategic_pillars.map((pillar, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-6 space-y-4 card-elevated">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 bg-primary/15 text-primary rounded text-xs font-semibold">{pillar.focus_area}</span>
                          </div>
                          <h4 className="font-bold text-foreground text-lg mt-2">{pillar.pillar_name}</h4>
                        </div>
                      </div>

                      {pillar.pillar_description && (
                        <p className="text-sm text-muted-foreground leading-relaxed">{pillar.pillar_description}</p>
                      )}

                      {pillar.cto_vision_statement && (
                        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                          <p className="text-sm font-semibold text-primary mb-1">Vision</p>
                          <p className="text-sm text-foreground italic">{pillar.cto_vision_statement}</p>
                        </div>
                      )}

                      {pillar.key_technologies && pillar.key_technologies.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-muted-foreground mb-2">Key Technologies</p>
                          <div className="flex flex-wrap gap-2">
                            {pillar.key_technologies.map((tech, j) => (
                              <span key={j} className="px-2 py-1 bg-muted rounded text-sm text-muted-foreground">{tech}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {pillar.strategic_risks && (
                        <div className="border-t border-border pt-3">
                          <p className="text-sm font-semibold text-destructive/70 mb-1">Strategic Risks</p>
                          <p className="text-sm text-muted-foreground">{pillar.strategic_risks}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Innovation Roadmap */}
            {innovxData.innovation_roadmap && innovxData.innovation_roadmap.length > 0 && (
              <Section title="Innovation Roadmap" subtitle="Strategic timeline and phasing">
                <div className="space-y-4">
                  {innovxData.innovation_roadmap.map((item, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-6 space-y-4 card-elevated">
                      <div className="flex items-center gap-3">
                        <div className="px-3 py-1 bg-primary/15 text-primary rounded-full text-xs font-bold uppercase">{item.time_horizon}</div>
                        <span className="px-3 py-1 bg-muted/50 text-muted-foreground rounded text-xs font-semibold">{item.innovation_type}</span>
                      </div>

                      <div>
                        <h4 className="font-bold text-foreground text-lg">{item.innovation_theme}</h4>
                        <p className="text-sm text-muted-foreground mt-2">{item.problem_statement}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-2">Target Customers</p>
                          <p className="text-sm text-foreground">{item.target_customer}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-2">Expected Outcome</p>
                          <p className="text-sm text-foreground">{item.expected_outcome}</p>
                        </div>
                      </div>

                      {item.required_capabilities && item.required_capabilities.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-2">Required Capabilities</p>
                          <div className="flex flex-wrap gap-2">
                            {item.required_capabilities.map((cap, j) => (
                              <span key={j} className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">{cap}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Competitive Landscape */}
            {innovxData.competitive_landscape && innovxData.competitive_landscape.length > 0 && (
              <Section title="Competitive Landscape" subtitle="Key competitors and their strategic bets">
                <div className="grid gap-4 sm:grid-cols-2">
                  {innovxData.competitive_landscape.map((competitor, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card p-6 space-y-4 card-elevated">
                      <div className="space-y-2">
                        <h4 className="font-bold text-foreground text-lg">{competitor.competitor_name}</h4>
                        <div className="flex items-center gap-2">
                          <span className={cn("px-2 py-1 rounded-full text-xs font-semibold", competitor.competitor_type === "Direct" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning")}>
                            {competitor.competitor_type}
                          </span>
                          <span className={cn("px-2 py-1 rounded-full text-xs font-semibold", threatColors[competitor.threat_level] || "bg-muted text-muted-foreground")}>
                            {competitor.threat_level} Threat
                          </span>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Strategic Bet</p>
                        <p className="text-sm font-semibold text-foreground">{competitor.bet_name}</p>
                      </div>

                      {competitor.bet_description && (
                        <p className="text-sm text-muted-foreground leading-relaxed">{competitor.bet_description}</p>
                      )}

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {competitor.market_positioning && (
                          <div>
                            <p className="font-semibold text-muted-foreground">Positioning</p>
                            <p className="text-foreground mt-1">{competitor.market_positioning}</p>
                          </div>
                        )}
                        {competitor.core_strength && (
                          <div>
                            <p className="font-semibold text-muted-foreground">Core Strength</p>
                            <p className="text-foreground mt-1">{competitor.core_strength}</p>
                          </div>
                        )}
                      </div>

                      {competitor.strategic_objective && (
                        <div className="bg-muted/50 rounded p-3 border border-border/50">
                          <p className="text-xs font-semibold text-muted-foreground mb-1">Objective</p>
                          <p className="text-xs text-foreground">{competitor.strategic_objective}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </>
        ) : !isLoading && !error ? (
          <div className="text-center py-16 text-muted-foreground">
            <p>No INNOVX data available for this company.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      <p className="text-base text-muted-foreground mt-2 mb-6">{subtitle}</p>
      {children}
    </section>
  );
}

function InfoChip({ icon: Icon, label, value }: { icon: typeof Globe; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg border border-border/50">
      <Icon className="h-4 w-4 text-primary shrink-0" />
      <div>
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className="text-base font-medium text-foreground truncate">{value}</div>
      </div>
    </div>
  );
}
