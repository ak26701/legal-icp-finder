"use client";

import { ScoredCompany } from "@/app/api/score/route";

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 85
      ? "bg-emerald-500/20 text-emerald-400"
      : score >= 70
      ? "bg-yellow-500/20 text-yellow-400"
      : "bg-gray-700 text-gray-400";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${color}`}>
      {score}
    </span>
  );
}

export default function CompanyTable({
  companies,
  onSelect,
}: {
  companies: ScoredCompany[];
  onSelect: (c: ScoredCompany) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase tracking-wide">
            <th className="text-left px-4 py-3 font-medium">Company</th>
            <th className="text-left px-4 py-3 font-medium">Industry</th>
            <th className="text-left px-4 py-3 font-medium">Stage</th>
            <th className="text-left px-4 py-3 font-medium">Funding</th>
            <th className="text-left px-4 py-3 font-medium">HQ</th>
            <th className="text-left px-4 py-3 font-medium">ICP Score</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {companies.map((c, i) => (
            <tr
              key={c.id}
              className={`border-b border-gray-800/50 hover:bg-gray-900/60 transition-colors ${
                i % 2 === 0 ? "bg-gray-900/20" : ""
              }`}
            >
              <td className="px-4 py-3 font-medium text-white">{c.name}</td>
              <td className="px-4 py-3 text-gray-400">{c.industry}</td>
              <td className="px-4 py-3 text-gray-400">{c.stage}</td>
              <td className="px-4 py-3 text-gray-400">${c.funding_amount_m}M</td>
              <td className="px-4 py-3 text-gray-400">{c.headquarters}</td>
              <td className="px-4 py-3">
                <ScoreBadge score={c.score} />
              </td>
              <td className="px-4 py-3">
                <button
                  onClick={() => onSelect(c)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  View →
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {companies.length === 0 && (
        <div className="text-center text-gray-500 text-sm py-10">No companies match your filters.</div>
      )}
    </div>
  );
}
