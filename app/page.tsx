"use client";

import { useEffect, useState } from "react";
import { ScoredCompany } from "@/app/api/score/route";
import CompanyTable from "@/components/CompanyTable";
import CompanyDrawer from "@/components/CompanyDrawer";

export default function Home() {
  const [companies, setCompanies] = useState<ScoredCompany[]>([]);
  const [filtered, setFiltered] = useState<ScoredCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [selected, setSelected] = useState<ScoredCompany | null>(null);

  useEffect(() => {
    fetch("/api/score")
      .then((r) => r.json())
      .then((d) => {
        setCompanies(d.companies);
        setFiltered(d.companies);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let result = companies;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.industry.toLowerCase().includes(q) ||
          c.headquarters.toLowerCase().includes(q)
      );
    }
    if (stageFilter !== "All") {
      result = result.filter((c) => c.stage === stageFilter);
    }
    setFiltered(result);
  }, [search, stageFilter, companies]);

  const stages = ["All", ...Array.from(new Set(companies.map((c) => c.stage))).sort()];

  return (
    <main className="min-h-screen bg-gray-950 text-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              C
            </div>
            <span className="text-sm text-gray-400 font-medium tracking-wide uppercase">
              Crosby · ICP Finder
            </span>
          </div>
          <h1 className="text-3xl font-semibold text-white">
            Legal ICP Pipeline
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            {companies.length} companies scored by legal workload signals — funding recency, stage fit, industry, and hiring activity.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder="Search by name, industry, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
          >
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Prospects", value: filtered.length },
            {
              label: "Avg ICP Score",
              value: filtered.length
                ? Math.round(filtered.reduce((a, c) => a + c.score, 0) / filtered.length)
                : 0,
            },
            {
              label: "High Fit (80+)",
              value: filtered.filter((c) => c.score >= 80).length,
            },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-lg px-5 py-4">
              <div className="text-2xl font-semibold text-white">{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-gray-500 text-sm py-20 text-center">Loading prospects...</div>
        ) : (
          <CompanyTable companies={filtered} onSelect={setSelected} />
        )}
      </div>

      {/* Drawer */}
      {selected && (
        <CompanyDrawer company={selected} onClose={() => setSelected(null)} />
      )}
    </main>
  );
}
