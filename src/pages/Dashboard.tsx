import { useNavigate } from "react-router-dom";
import { Building2, Crown, Star, Sparkles, Briefcase } from "lucide-react";
import { useCompanyStats } from "@/hooks/useCompanies";
import { CompanySearch } from "@/components/CompanySearch";

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: counts, isLoading, error } = useCompanyStats();

  const defaultCounts = {
    total: 0,
    Marquee: 0,
    SuperDream: 0,
    Dream: 0,
    Regular: 0,
  };

  const stats = counts || defaultCounts;

  const cards = [
    { title: "Total Companies", count: stats.total, icon: Building2, filter: "", color: "text-foreground", bg: "bg-muted/50" },
    { title: "Marquee", count: stats.Marquee, icon: Crown, filter: "Marquee", color: "text-marquee", bg: "bg-marquee/5" },
    { title: "Super Dream", count: stats.SuperDream, icon: Sparkles, filter: "SuperDream", color: "text-super-dream", bg: "bg-super-dream/5" },
    { title: "Dream", count: stats.Dream, icon: Star, filter: "Dream", color: "text-dream", bg: "bg-dream/5" },
    { title: "Regular", count: stats.Regular, icon: Briefcase, filter: "Regular", color: "text-regular", bg: "bg-regular/5" },
  ];

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-10 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Placement ecosystem overview</p>
        {error && <p className="text-destructive text-sm mt-2">Failed to load data. Please check your Supabase configuration.</p>}
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map((card) => (
          <button
            key={card.title}
            onClick={() =>
              navigate(
                card.filter
                  ? `/companies?category=${card.filter}`
                  : "/companies"
              )
            }
            className="card-elevated rounded-xl border border-border bg-card p-5 text-left cursor-pointer group"
            disabled={isLoading}
          >
            <div className={`inline-flex p-2 rounded-lg ${card.bg} mb-3`}>
              <card.icon className={`h-5 w-5 ${card.color}`} />
            </div>
            <div className="text-3xl font-bold text-foreground">{isLoading ? "-" : card.count}</div>
            <div className="text-sm text-muted-foreground mt-1">{card.title}</div>
          </button>
        ))}
      </div>

      {/* Search Section */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-foreground">Quick Access</h2>
        <CompanySearch />
      </div>
    </div>
  );
}
