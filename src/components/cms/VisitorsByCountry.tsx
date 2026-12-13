"use client";

import { useState, type ReactNode } from "react";
import { Globe } from "lucide-react";
import { formatCompactNumber } from "@/lib/format";
import { COUNTRIES } from "@/lib/countries";

export type CountryCount = { code: string | null; count: number };
export type VisitorRange = { key: string; label: string; days: number | null; countries: CountryCount[] };

function countryName(code: string | null) {
  if (!code) return "Unknown";
  return COUNTRIES.find((c) => c.code === code)?.name ?? code;
}

// All ranges arrive pre-computed from the server, so switching is instant.
// Flags are SVGs rendered on the server (emoji flags don't display on Windows).
export function VisitorsByCountry({
  ranges,
  flags,
}: {
  ranges: VisitorRange[];
  flags: Record<string, ReactNode>;
}) {
  const [activeKey, setActiveKey] = useState(ranges[0].key);
  const range = ranges.find((r) => r.key === activeKey) ?? ranges[0];
  const totalVisitors = range.countries.reduce((sum, c) => sum + c.count, 0);
  const topCountries = [...range.countries].sort((a, b) => b.count - a.count).slice(0, 10);

  return (
    <div className="mt-6 rounded-2xl bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-alt">
          <Globe size={18} className="text-brand-500" />
          Visitors by Country
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-[#8C9C92]">
            {formatCompactNumber(totalVisitors)} visitors • {range.days ? `last ${range.days} days` : "all time"}
          </p>
          <div className="flex rounded-full bg-brand-50 p-0.5 text-xs font-medium">
            {ranges.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setActiveKey(r.key)}
                aria-pressed={r.key === range.key}
                className={`rounded-full px-3 py-1 transition-colors ${
                  r.key === range.key ? "bg-brand-500 text-white" : "text-[#526056] hover:text-ink-alt"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {topCountries.length === 0 ? (
        <p className="mt-5 text-sm text-ink-soft/60">
          No visitor data yet. Visits will appear here as people browse the site.
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {topCountries.map((c) => {
            const pct = Math.round((c.count / totalVisitors) * 100);
            return (
              <div key={c.code ?? "unknown"} className="flex items-center gap-3 text-[13px]">
                <span className="flex w-6 justify-center">
                  {(c.code && flags[c.code]) ?? <Globe size={16} className="text-[#8C9C92]" />}
                </span>
                <span className="w-40 truncate font-medium text-ink-alt">{countryName(c.code)}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-50">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.max(pct, 2)}%` }} />
                </div>
                <span className="w-20 text-right text-[#526056]">
                  {c.count} <span className="text-[#8C9C92]">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
