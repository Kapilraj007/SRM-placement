import { useState, useMemo, useEffect } from "react";
import { SKILL_SETS, SKILL_SET_LABELS, companySkillRatings } from "@/data/companies";
import { CompanyLogo } from "@/components/CompanySearch";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Grid2X2, TableIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchAllCompanies } from "@/services/companiesService";
import type { CompanyShort } from "@/services/companiesService";

const bloomColors: Record<string, string> = {
  CO: "bg-[hsl(210,40%,60%)]/15 text-[hsl(210,40%,50%)]",
  AP: "bg-primary/10 text-primary",
  AN: "bg-warning/10 text-warning",
  EV: "bg-destructive/10 text-destructive",
  CR: "bg-marquee/10 text-marquee",
};

const bloomLabels: Record<string, string> = {
  CO: "Comprehension",
  AP: "Application",
  AN: "Analysis",
  EV: "Evaluation",
  CR: "Creation",
};

type ViewMode = "table" | "card";

export default function HiringSkillsGlobal() {
  const [companies, setCompanies] = useState<CompanyShort[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [visibleSkills, setVisibleSkills] = useState<Set<string>>(new Set(SKILL_SETS));
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [page, setPage] = useState(0);
  const [companySearch, setCompanySearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const navigate = useNavigate();

  // Load companies from database
  useEffect(() => {
    const loadCompanies = async () => {
      setIsLoading(true);
      try {
        const data = await fetchAllCompanies();
        setCompanies(data.length > 0 ? data : []);
      } catch (error) {
        console.error("Failed to load companies:", error);
        setCompanies([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadCompanies();
  }, []);

  const toggleSkill = (s: string) => {
    const next = new Set(visibleSkills);
    if (next.has(s)) { 
      if (next.size > 1) next.delete(s); 
    }
    else next.add(s);
    setVisibleSkills(next);
    // Reset to first page when filter changes
    setPage(0);
  };

  const visibleList = Array.from(visibleSkills).slice(0, 10); // Limit visible skills in card view
  
  // Filter companies by search
  const filteredCompanies = useMemo(() => {
    if (!companySearch.trim()) return companies;
    const query = companySearch.toLowerCase();
    return companies.filter(c => 
      c.name.toLowerCase().includes(query) || 
      c.short_name.toLowerCase().includes(query)
    );
  }, [companySearch, companies]);

  const totalCompanies = filteredCompanies.length;
  const totalPages = Math.ceil(totalCompanies / rowsPerPage);
  
  // Ensure page is valid
  const validPage = Math.max(0, Math.min(page, totalPages - 1));
  const paged = filteredCompanies.slice(validPage * rowsPerPage, (validPage + 1) * rowsPerPage);
  const startIdx = validPage * rowsPerPage + 1;
  const endIdx = Math.min((validPage + 1) * rowsPerPage, totalCompanies);

  if (isLoading) {
    return (
      <div className="p-4 lg:p-10 max-w-full mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Hiring Skill Sets</h1>
          <p className="text-muted-foreground mt-1">Compare skill expectations and cognitive depth across recruiters</p>
        </div>
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          Loading companies data...
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-10 max-w-full mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Hiring Skill Sets</h1>
        <p className="text-muted-foreground mt-1">Compare skill expectations and cognitive depth across recruiters</p>
      </div>

      {/* Controls Section */}
      <div className="space-y-4">
        {/* Skill Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          {SKILL_SETS.map((s) => (
            <button
              key={s}
              onClick={() => toggleSkill(s)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap",
                visibleSkills.has(s) ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border hover:border-primary/50"
              )}
            >
              {SKILL_SET_LABELS[s]}
            </button>
          ))}
        </div>

        {/* Top Controls Bar */}
        <div className="flex flex-col gap-3 p-4 bg-muted/30 rounded-lg border border-border">
          {/* Company Search */}
          <Input
            placeholder="Search companies..."
            value={companySearch}
            onChange={(e) => {
              setCompanySearch(e.target.value);
              setPage(0);
            }}
            className="bg-card"
          />

          {/* Stats and Options */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{startIdx}</span>–<span className="font-semibold text-foreground">{endIdx}</span> of <span className="font-semibold text-foreground">{totalCompanies}</span> companies
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* View Mode Toggle (hidden on mobile, shown on desktop) */}
              <div className="hidden sm:flex items-center gap-1 border border-border rounded-lg p-1">
                <Button
                  variant={viewMode === "table" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("table")}
                  className="h-8 px-2"
                >
                  <TableIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "card" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("card")}
                  className="h-8 px-2"
                >
                  <Grid2X2 className="h-4 w-4" />
                </Button>
              </div>

              {/* Rows Per Page Selector */}
              <select
                value={rowsPerPage}
                onChange={(e) => { 
                  setRowsPerPage(Number(e.target.value)); 
                  setPage(0); 
                }}
                className="px-3 py-2 border border-border rounded-lg text-sm bg-card text-foreground cursor-pointer"
              >
                <option value={10}>10 rows</option>
                <option value={20}>20 rows</option>
                <option value={50}>50 rows</option>
                <option value={100}>100 rows</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Table View (Desktop) */}
      {viewMode === "table" && (
        <div className="hidden sm:block overflow-x-auto rounded-xl border border-border">
          <div className="min-w-full inline-block">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="sticky left-0 top-0 bg-muted/50 z-20 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground min-w-[180px] border-r-2 border-border">
                    Company
                  </th>
                  {visibleList.map((s) => (
                    <th 
                      key={s} 
                      className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground min-w-[100px] border-l border-border"
                    >
                      <div className="break-words leading-tight">
                        {SKILL_SET_LABELS[s]}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map((company, ci) => {
                  const ratings = companySkillRatings[company.company_id] || {};
                  return (
                    <tr 
                      key={company.company_id} 
                      className={cn(
                        "border-b border-border hover:bg-primary/5 transition-colors",
                        ci % 2 === 0 ? "bg-card" : "bg-muted/20"
                      )}
                    >
                      <td className="sticky left-0 z-10 bg-inherit border-r-2 border-border px-4 py-4 shadow-sm">
                        <button
                          onClick={() => navigate(`/companies/${company.company_id}`)}
                          className="flex items-center gap-2 hover:text-primary transition-colors group min-w-0"
                        >
                          <CompanyLogo name={company.short_name} url={company.logo_url} size="sm" />
                          <div className="text-left min-w-0 flex-1">
                            <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors line-clamp-1">{company.short_name}</span>
                            {company.category && (
                              <span className="text-xs text-muted-foreground">{company.category}</span>
                            )}
                          </div>
                        </button>
                      </td>
                      {visibleList.map((s) => {
                        const cell = ratings[s];
                        if (!cell) return (
                          <td key={s} className="px-3 py-4 text-center text-xs text-muted-foreground border-l border-border">
                            —
                          </td>
                        );
                        return (
                          <td 
                            key={s} 
                            className="px-3 py-4 text-center border-l border-border hover:bg-muted/50 transition-colors" 
                            title={`${cell.rating}/10 — ${bloomLabels[cell.bloom] || cell.bloom}`}
                          >
                            <div className="flex flex-col items-center gap-1">
                              <span className={cn(
                                "text-lg font-bold",
                                cell.rating >= 8 ? "text-foreground" : cell.rating >= 5 ? "text-muted-foreground" : "text-muted-foreground/60"
                              )}>
                                {cell.rating}
                              </span>
                              <span className={cn(
                                "px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap",
                                bloomColors[cell.bloom] || "bg-muted text-muted-foreground"
                              )}>
                                {cell.bloom}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Card View (Mobile Friendly) */}
      {viewMode === "card" || (viewMode === "table" && window.innerWidth < 640) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paged.map((company) => {
            const ratings = companySkillRatings[company.company_id] || {};
            const skillsWithData = Array.from(visibleSkills).filter(s => ratings[s]);
            
            return (
              <div
                key={company.company_id}
                className="rounded-lg border border-border bg-card p-4 space-y-4 hover:shadow-lg transition-shadow"
              >
                {/* Company Header */}
                <button
                  onClick={() => navigate(`/companies/${company.company_id}`)}
                  className="flex items-center gap-3 hover:text-primary transition-colors group w-full"
                >
                  <CompanyLogo name={company.short_name} url={company.logo_url} size="sm" />
                  <div className="text-left flex-1">
                    <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">{company.name}</h3>
                    {company.category && (
                      <span className="text-xs text-muted-foreground">{company.category}</span>
                    )}
                  </div>
                </button>

                {/* Skills Grid */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground">Top Skills</p>
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                    {skillsWithData.slice(0, 8).map((s) => {
                      const cell = ratings[s];
                      return (
                        <div 
                          key={s} 
                          className="rounded-lg bg-muted/50 p-2 text-center hover:bg-muted transition-colors"
                          title={`${SKILL_SET_LABELS[s]}: ${cell.rating}/10`}
                        >
                          <p className="text-xs font-medium text-foreground truncate">{s}</p>
                          <div className="flex items-center justify-center gap-1 mt-1">
                            <span className="text-sm font-bold text-foreground">{cell.rating}</span>
                            <span className={cn(
                              "px-1 py-0.5 rounded text-[8px] font-bold",
                              bloomColors[cell.bloom] || "bg-muted text-muted-foreground"
                            )}>
                              {cell.bloom}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {skillsWithData.length > 8 && (
                    <p className="text-xs text-muted-foreground text-center">+{skillsWithData.length - 8} more skills</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-muted/30 rounded-lg border border-border">
          <div className="text-sm text-muted-foreground">
            Page <span className="font-semibold text-foreground">{validPage + 1}</span> of <span className="font-semibold text-foreground">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-end">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setPage(Math.max(0, validPage - 1))}
              disabled={validPage === 0}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Previous</span>
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i;
                } else if (validPage < 3) {
                  pageNum = i;
                } else if (validPage >= totalPages - 3) {
                  pageNum = totalPages - 5 + i;
                } else {
                  pageNum = validPage - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === validPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPage(pageNum)}
                    className={cn("h-8 w-8 p-0", pageNum === validPage && "pointer-events-none")}
                  >
                    {pageNum + 1}
                  </Button>
                );
              })}
            </div>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setPage(Math.min(totalPages - 1, validPage + 1))}
              disabled={validPage >= totalPages - 1}
              className="gap-1"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground p-4 rounded-xl border border-border bg-muted/30">
        <span className="font-semibold text-foreground">Bloom's Taxonomy:</span>
        <div className="flex flex-wrap gap-3">
          {Object.entries(bloomLabels).map(([code, label]) => (
            <span key={code} className="flex items-center gap-1.5">
              <span className={cn("px-1.5 py-0.5 rounded font-bold text-xs", bloomColors[code])}>{code}</span>
              <span className="hidden sm:inline">{label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* No Results Message */}
      {paged.length === 0 && companies.length > 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No companies found matching "{companySearch}"</p>
          <Button variant="ghost" size="sm" onClick={() => setCompanySearch("")} className="mt-4">
            Clear search
          </Button>
        </div>
      )}

      {/* No Data Message */}
      {companies.length === 0 && !isLoading && (
        <div className="text-center py-12 text-muted-foreground">
          <p>No companies data available</p>
        </div>
      )}
    </div>
  );
}
