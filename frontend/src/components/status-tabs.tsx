import Link from "next/link";
import { ORDER_STATUSES } from "@/lib/order-actions";

interface StatusTabsProps {
  basePath: string;
  counts: Record<string, number>;
  active: string;
}

export function StatusTabs({ basePath, counts, active }: StatusTabsProps) {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const tabs = [
    { key: "ALL", label: "All", count: total },
    ...ORDER_STATUSES.map((s) => ({
      key: s,
      label: s.charAt(0) + s.slice(1).toLowerCase(),
      count: counts[s] ?? 0,
    })),
  ];

  return (
    <nav className="mb-4 flex flex-wrap gap-2" aria-label="Filter orders by status">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.key === "ALL" ? basePath : `${basePath}?status=${t.key}`}
          aria-current={active === t.key ? "page" : undefined}
          className={`rounded-full px-3 py-1 text-sm transition ${
            active === t.key
              ? "bg-brand font-semibold text-white"
              : "bg-white text-ocean-700 shadow-sm hover:bg-ocean-100"
          }`}
        >
          {t.label} <span className="opacity-70">({t.count})</span>
        </Link>
      ))}
    </nav>
  );
}