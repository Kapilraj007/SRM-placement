import { useState, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { CategoryBadge } from "./CategoryBadge";
import { useCompanies } from "@/hooks/useCompanies";
import type { CompanyShort } from "@/services/companiesService";

interface CompanySearchProps {
  onSelect?: (company: CompanyShort) => void;
  placeholder?: string;
  filterCategory?: string;
}

export function CompanySearch({ onSelect, placeholder = "Search by company name (e.g., Amazon, TCS, Microsoft)", filterCategory }: CompanySearchProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { data: companies = [], isLoading } = useCompanies();

  const filtered = companies.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.short_name.toLowerCase().includes(query.toLowerCase());
    const matchesCat = filterCategory ? c.category === filterCategory : true;
    return matchesSearch && matchesCat;
  }).slice(0, 5);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (company: CompanyShort) => {
    setOpen(false);
    setQuery("");
    if (onSelect) {
      onSelect(company);
    } else {
      navigate(`/companies/${company.company_id}`);
    }
  };

  return (
    <div ref={ref} className="relative w-full max-w-2xl mx-auto">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="w-full h-12 pl-12 pr-4 rounded-xl border border-border bg-card text-foreground text-base placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        />
      </div>
      {open && query.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
          {isLoading ? (
            <div className="p-4 text-sm text-muted-foreground text-center">
              Loading companies...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-4 text-sm text-muted-foreground text-center">
              No companies found matching your search.
            </div>
          ) : (
            filtered.map((c) => (
              <button
                key={c.company_id}
                onClick={() => handleSelect(c)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors text-left"
              >
                <CompanyLogo name={c.short_name} url={c.logo_url} size="sm" />
                <span className="font-medium text-foreground text-sm">{c.name}</span>
                <CategoryBadge category={c.category} className="ml-auto" />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function CompanyLogo({ name, url, size = "md" }: { name: string; url: string; size?: "sm" | "md" | "lg" }) {
  const [err, setErr] = useState(false);
  const dims = size === "sm" ? "h-8 w-8" : size === "md" ? "h-12 w-12" : "h-16 w-16";
  const textSize = size === "sm" ? "text-xs" : size === "md" ? "text-sm" : "text-lg";

  if (err) {
    return (
      <div className={`${dims} rounded-lg bg-muted flex items-center justify-center ${textSize} font-bold text-muted-foreground shrink-0`}>
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={name}
      className={`${dims} rounded-lg object-contain bg-card border border-border p-1 shrink-0`}
      onError={() => setErr(true)}
    />
  );
}
