import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  Marquee: "bg-marquee/10 text-marquee border-marquee/20",
  SuperDream: "bg-super-dream/10 text-super-dream border-super-dream/20",
  Dream: "bg-dream/10 text-dream border-dream/20",
  Regular: "bg-regular/10 text-regular border-regular/20",
};

const labels: Record<string, string> = {
  Marquee: "Marquee",
  SuperDream: "Super Dream",
  Dream: "Dream",
  Regular: "Regular",
};

export function CategoryBadge({ category, className }: { category: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border", styles[category] || styles.Regular, className)}>
      {labels[category] || category}
    </span>
  );
}
