import { useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useCompanies } from "@/hooks/useCompanies";
import { CompanySearch, CompanyLogo } from "@/components/CompanySearch";
import { CategoryBadge } from "@/components/CategoryBadge";
import { MapPin, Calendar, Users } from "lucide-react";
import type { CompanyShort } from "@/services/companiesService";

export default function Companies() {
  const [params] = useSearchParams();
  const categoryFilter = params.get("category") || "";
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { data: companies = [], isLoading, error } = useCompanies();

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      const matchCat = categoryFilter ? c.category === categoryFilter : true;
      const matchSearch = search
        ? c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.short_name.toLowerCase().includes(search.toLowerCase())
        : true;
      return matchCat && matchSearch;
    });
  }, [categoryFilter, search, companies]);

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Companies</h1>
        <p className="text-muted-foreground mt-1">
          {categoryFilter ? `Showing ${categoryFilter === "SuperDream" ? "Super Dream" : categoryFilter} companies` : "Browse all recruiting companies"}
        </p>
        {error && <p className="text-destructive text-sm mt-2">Failed to load companies. Please check your Supabase connection.</p>}
      </div>

      <CompanySearch
        onSelect={(c) => navigate(`/companies/${c.company_id}`)}
        filterCategory={categoryFilter}
      />

      {isLoading ? (
        <div className="text-center py-16 text-muted-foreground">
          Loading companies...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((company) => (
              <CompanyCard key={company.company_id} company={company} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              No companies found matching your criteria.
            </div>
          )}
        </>
      )}
    </div>
  );
}

function CompanyCard({ company }: { company: CompanyShort }) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(`/companies/${company.company_id}`)}
      className="card-elevated rounded-xl border border-border bg-card p-5 text-left flex flex-col gap-4 cursor-pointer"
    >
      <div className="flex items-start gap-3">
        <CompanyLogo name={company.short_name} url={company.logo_url} />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-foreground text-base truncate">{company.name}</h3>
          {company.nature_of_company && (
            <p className="text-sm text-muted-foreground">{company.nature_of_company}</p>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm text-muted-foreground">
        {company.incorporation_year && (
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5" />
            <span>Est. {company.incorporation_year}</span>
          </div>
        )}
        {company.employee_size && (
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5" />
            <span>{company.employee_size}</span>
          </div>
        )}
        {company.headquarters_address && (
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5" />
            <span>{company.headquarters_address}</span>
          </div>
        )}
      </div>

      <CategoryBadge category={company.category} className="self-start" />
    </button>
  );
}
