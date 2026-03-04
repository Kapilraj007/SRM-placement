import { useParams, useSearchParams } from "react-router-dom";
import { useState, useMemo } from "react";
import { useCompanies } from "@/hooks/useCompanies";
import { useHiringRolesByCompanyId } from "@/hooks/useHiringRoles";
import { CompanySubHeader } from "./CompanyHiringRounds";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

// Mock level-wise topics
const levelTopics: Record<string, string[][]> = {
  COD: [["Variables", "Loops"], ["Functions", "Arrays"], ["Strings", "Recursion"], ["File I/O", "Error Handling"], ["OOP Basics", "Modules"], ["Design Patterns", "Testing"], ["Concurrency", "Streams"], ["Frameworks", "APIs"], ["Performance", "Profiling"], ["Architecture", "Scale"]],
  DSA: [["Arrays", "Sorting"], ["Linked Lists", "Stacks"], ["Queues", "Hashing"], ["Trees", "BST"], ["Heaps", "Graphs"], ["BFS/DFS", "Topo Sort"], ["DP Basics", "Greedy"], ["Advanced DP", "Segment Trees"], ["Network Flow", "String Algo"], ["Research-level", "NP Problems"]],
  APTI: [["Number Systems", "Percentages"], ["Ratio", "Averages"], ["Time & Work", "Speed"], ["Probability", "Permutations"], ["Logical Reasoning", "Puzzles"], ["Data Interpretation", "Charts"], ["Advanced Logic", "Series"], ["Verbal Reasoning", "Critical"], ["Complex DI", "Caselets"], ["Strategy", "Decision Making"]],
  COMM: [["Self Intro", "Basics"], ["Email Writing", "Clarity"], ["Presentation", "Confidence"], ["Group Discussion", "Active Listening"], ["Negotiation", "Empathy"], ["Leadership Comm", "Feedback"], ["Cross-cultural", "Remote Comm"], ["Executive Comm", "Storytelling"], ["Crisis Comm", "Diplomacy"], ["Thought Leadership", "Public Speaking"]],
  OOD: [["Classes", "Objects"], ["Inheritance", "Polymorphism"], ["Encapsulation", "Abstraction"], ["SOLID Principles"], ["Design Patterns Intro"], ["Creational Patterns"], ["Structural Patterns"], ["Behavioral Patterns"], ["Architecture Patterns"], ["Domain Modeling"]],
  AINE: [["AI Basics", "ML Intro"], ["Supervised Learning"], ["Neural Networks"], ["NLP Basics"], ["Computer Vision"], ["Deep Learning"], ["LLMs", "Transformers"], ["Prompt Engineering"], ["AI Agents"], ["Frontier Research"]],
  SQL: [["SELECT", "WHERE"], ["JOINs", "GROUP BY"], ["Subqueries", "Views"], ["Indexes", "Keys"], ["Normalization"], ["Stored Procedures"], ["Transactions"], ["Query Optimization"], ["Data Modeling"], ["Distributed DB"]],
  SYSD: [["Client-Server", "APIs"], ["Load Balancing"], ["Caching", "CDN"], ["Database Design"], ["Message Queues"], ["Microservices"], ["Consistency", "CAP"], ["Scalability"], ["Fault Tolerance"], ["Global Systems"]],
  DEVOPS: [["Git Basics", "CLI"], ["CI/CD Intro"], ["Docker", "Containers"], ["Kubernetes"], ["Cloud Basics"], ["IaC", "Terraform"], ["Monitoring"], ["Security"], ["Multi-cloud"], ["Platform Eng"]],
  SWE: [["Code Quality"], ["Testing Basics"], ["Version Control"], ["Agile", "Scrum"], ["Code Review"], ["Documentation"], ["Refactoring"], ["Architecture"], ["Tech Debt"], ["Engineering Leadership"]],
  NETW: [["OSI Model"], ["TCP/IP"], ["HTTP/HTTPS"], ["DNS", "DHCP"], ["Sockets"], ["REST", "gRPC"], ["WebSockets"], ["Security", "TLS"], ["CDN", "Proxy"], ["Network Design"]],
  OS: [["Process", "Thread"], ["Scheduling"], ["Memory Mgmt"], ["Virtual Memory"], ["File Systems"], ["Deadlocks"], ["Sync Primitives"], ["I/O Systems"], ["Virtualization"], ["Containers"]],
};

const ITEMS_PER_PAGE = 5;

export default function CompanySkillSets() {
  const { id } = useParams();
  const companyId = Number(id);
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get current page from URL
  const currentPage = parseInt(searchParams.get("page") || "1");
  
  // Get filter from URL
  const filterQuery = searchParams.get("search") || "";
  const [localFilter, setLocalFilter] = useState(filterQuery);

  // Fetch short data for header
  const { data: companies = [] } = useCompanies();
  const company = companies.find((c) => c.company_id === companyId);

  // Fetch hiring roles data to get skill sets per role
  const { data: hiringData, isLoading, error } = useHiringRolesByCompanyId(companyId);

  if (!company) return <div className="p-10 text-center text-muted-foreground">Company not found.</div>;

  // Extract all unique skill sets from hiring data
  const allSkillSets = new Set<string>();
  hiringData?.job_role_details?.forEach((role) => {
    role.hiring_rounds?.forEach((round) => {
      round.skill_sets?.forEach((skill) => {
        allSkillSets.add(skill.skill_set_code);
      });
    });
  });

  // Filter skill sets based on search
  const filteredSkillSets = useMemo(() => {
    let items = Array.from(allSkillSets).sort();
    
    if (filterQuery.trim()) {
      items = items.filter((skillCode) => {
        const label = SKILL_SET_LABELS[skillCode] || skillCode;
        return label.toLowerCase().includes(filterQuery.toLowerCase()) || 
               skillCode.toLowerCase().includes(filterQuery.toLowerCase());
      });
    }
    
    return items;
  }, [allSkillSets, filterQuery]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredSkillSets.length / ITEMS_PER_PAGE);
  const validPage = Math.max(1, Math.min(currentPage, totalPages || 1));
  const startIndex = (validPage - 1) * ITEMS_PER_PAGE;
  const paginatedSkillSets = filteredSkillSets.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Update URL when filters change
  const handleFilterChange = (query: string) => {
    setLocalFilter(query);
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set("search", query);
    }
    params.set("page", "1");
    setSearchParams(params);
  };

  const handleClearFilter = () => {
    setLocalFilter("");
    setSearchParams({});
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams();
    if (filterQuery.trim()) {
      params.set("search", filterQuery);
    }
    params.set("page", page.toString());
    setSearchParams(params);
  };

  return (
    <div className="animate-fade-in">
      <CompanySubHeader company={company} active="skills" />

      <div className="max-w-full mx-auto px-6 lg:px-10 py-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Hiring Skill Sets</h2>
        <p className="text-muted-foreground mb-6">Skill–Level preparation grid — what to master at each depth</p>

        {error && (
          <div className="text-center py-16 text-destructive">
            <p>Failed to load hiring skill sets. Please check your Supabase connection.</p>
          </div>
        )}

        {isLoading && (
          <div className="text-center py-16 text-muted-foreground">
            Loading skill sets...
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* Filter Section */}
            <div className="mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <div className="flex-1 w-full sm:w-auto">
                <Input
                  type="text"
                  placeholder="Search skill sets (e.g., 'DSA', 'Coding')..."
                  value={localFilter}
                  onChange={(e) => handleFilterChange(e.target.value)}
                  className="bg-muted/50"
                />
              </div>
              {localFilter && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearFilter}
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  Clear
                </Button>
              )}
              <div className="text-sm text-muted-foreground">
                {filteredSkillSets.length} of {allSkillSets.size} skill sets
              </div>
            </div>

            {filteredSkillSets.length > 0 ? (
              <>
                {/* Skills Table */}
                <div className="rounded-xl border border-border bg-card mb-6">
                  <div className="max-w-full overflow-x-auto overscroll-x-contain">
                  <table className="w-max min-w-[1200px] border-separate border-spacing-0">
                    <thead>
                      <tr className="bg-muted/50">
                        <th className="sticky left-0 z-40 bg-muted px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground w-[220px] min-w-[220px] border-r-2 border-border">
                          Skill Set
                        </th>
                        {Array.from({ length: 10 }, (_, i) => (
                          <th
                            key={i}
                            className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground min-w-[120px] border-l border-border bg-muted/50"
                          >
                            <span
                              className="inline-block px-2 py-1 rounded-md"
                              style={{ backgroundColor: `hsl(175, ${40 + i * 5}%, ${92 - i * 3}%)` }}
                            >
                              Level {i + 1}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedSkillSets.map((skillCode, si) => {
                        const rowBgClass = si % 2 === 0 ? "bg-card" : "bg-muted/20";
                        const stickySkillBgClass = si % 2 === 0 ? "bg-card" : "bg-muted";

                        return (
                          <tr key={skillCode} className={rowBgClass}>
                            <td
                              className={cn(
                                "sticky left-0 z-30 px-4 py-3 font-medium text-sm text-foreground w-[220px] min-w-[220px] border-r-2 border-border shadow-[4px_0_8px_-6px_hsl(var(--border))]",
                                stickySkillBgClass,
                              )}
                            >
                              <div>
                                <div className="font-semibold">{SKILL_SET_LABELS[skillCode]}</div>
                                <div className="text-xs text-muted-foreground">{skillCode}</div>
                              </div>
                            </td>
                            {(levelTopics[skillCode] || Array(10).fill(["—"])).map((topics, li) => (
                              <td key={li} className="px-3 py-3 text-center min-w-[120px] border-l border-border">
                                <div className="flex flex-wrap gap-1 justify-center">
                                  {(topics || ["—"]).map((t, ti) => (
                                    <span key={ti} className="px-2 py-0.5 bg-muted rounded text-xs text-foreground">{t}</span>
                                  ))}
                                </div>
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </div>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      Showing {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, filteredSkillSets.length)} of {filteredSkillSets.length} skill sets
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => goToPage(validPage - 1)}
                        disabled={validPage === 1}
                      >
                        Previous
                      </Button>
                      
                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <Button
                            key={page}
                            variant={page === validPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => goToPage(page)}
                            className={cn(page === validPage && "pointer-events-none")}
                          >
                            {page}
                          </Button>
                        ))}
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => goToPage(validPage + 1)}
                        disabled={validPage === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <p>No skill sets found matching "{filterQuery}"</p>
                {filterQuery && (
                  <Button variant="ghost" size="sm" onClick={handleClearFilter} className="mt-4">
                    Clear filter and see all skill sets
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
