import { useNavigate } from "react-router-dom";
import { companies } from "@/data/companies";
import { CompanySearch, CompanyLogo } from "@/components/CompanySearch";
import { CategoryBadge } from "@/components/CategoryBadge";
import { Lightbulb, MapPin } from "lucide-react";

export default function InnovxGlobal() {
  const navigate = useNavigate();

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          INNOVX <span className="text-primary">— Innovation Accelerator</span>
        </h1>
        <p className="text-muted-foreground mt-1">Explore industry trends, innovation roadmaps, and student project ideas</p>
      </div>

      <CompanySearch
        onSelect={(c) => navigate(`/companies/${c.company_id}/innovx`)}
        placeholder="Search company to explore innovation intelligence..."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {companies.map((c) => (
          <button
            key={c.company_id}
            onClick={() => navigate(`/companies/${c.company_id}/innovx`)}
            className="card-elevated rounded-xl border border-border bg-card p-4 text-left flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative">
              <CompanyLogo name={c.short_name} url={c.logo_url} size="sm" />
              <Lightbulb className="absolute -bottom-1 -right-1 h-3.5 w-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-foreground text-sm truncate">{c.name}</h3>
              {c.headquarters_address && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="h-3 w-3" />{c.headquarters_address}</p>
              )}
            </div>
            <CategoryBadge category={c.category} />
          </button>
        ))}
      </div>
    </div>
  );
}
