"use client";

import { useEffect, useState } from "react";
import { ScoredCompany } from "@/app/api/score/route";

interface AdzunaJob {
  id: string;
  title: string;
  company: { display_name: string };
  location: { display_name: string };
  created: string;
  redirect_url: string;
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-gray-300">{value}</span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function CompanyDrawer({
  company,
  onClose,
}: {
  company: ScoredCompany;
  onClose: () => void;
}) {
  const [jobs, setJobs] = useState<AdzunaJob[]>([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [outreach, setOutreach] = useState("");
  const [outreachLoading, setOutreachLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setJobs([]);
    setOutreach("");
    setJobsLoading(true);
    fetch(`/api/jobs?company=${encodeURIComponent(company.name)}`)
      .then((r) => r.json())
      .then((d) => {
        setJobs(d.jobs ?? []);
        setJobsLoading(false);
      })
      .catch(() => setJobsLoading(false));
  }, [company.name]);

  function generateOutreach() {
    setOutreachLoading(true);
    const jobSignals = jobs.map((j) => j.title);
    fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, jobSignals }),
    })
      .then((r) => r.json())
      .then((d) => {
        setOutreach(d.outreach ?? "");
        setOutreachLoading(false);
      })
      .catch(() => setOutreachLoading(false));
  }

  function copyOutreach() {
    navigator.clipboard.writeText(outreach);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-gray-950 border-l border-gray-800 z-50 overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-white">{company.name}</h2>
              <p className="text-sm text-gray-400 mt-0.5">{company.industry} · {company.headquarters}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-300 text-xl leading-none"
            >
              ×
            </button>
          </div>

          {/* ICP Score */}
          <div className="bg-gray-900 rounded-xl p-4 mb-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-300">ICP Score</span>
              <span className="text-2xl font-bold text-white">{company.score}<span className="text-gray-500 text-base">/100</span></span>
            </div>
            <div className="space-y-3">
              <ScoreBar label="Funding Recency" value={company.score_breakdown.funding_recency} />
              <ScoreBar label="Funding Size" value={company.score_breakdown.funding_size} />
              <ScoreBar label="Stage Fit" value={company.score_breakdown.stage_fit} />
              <ScoreBar label="Industry Fit" value={company.score_breakdown.industry_fit} />
              <ScoreBar label="Headcount Fit" value={company.score_breakdown.headcount_fit} />
            </div>
          </div>

          {/* Why signals */}
          {company.score_reasons.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Why they fit</h3>
              <ul className="space-y-1.5">
                {company.score_reasons.map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-300">
                    <span className="text-indigo-400 mt-0.5">•</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Company details */}
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">About</h3>
            <p className="text-sm text-gray-400 leading-relaxed">{company.description}</p>
            <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
              <div className="bg-gray-900 rounded-lg p-3 border border-gray-800">
                <div className="text-gray-500 text-xs mb-1">Stage</div>
                <div className="text-white font-medium">{company.stage}</div>
              </div>
              <div className="bg-gray-900 rounded-lg p-3 border border-gray-800">
                <div className="text-gray-500 text-xs mb-1">Raised</div>
                <div className="text-white font-medium">${company.funding_amount_m}M ({company.funding_date})</div>
              </div>
              <div className="bg-gray-900 rounded-lg p-3 border border-gray-800">
                <div className="text-gray-500 text-xs mb-1">Employees</div>
                <div className="text-white font-medium">{company.employee_count.toLocaleString()}</div>
              </div>
              <div className="bg-gray-900 rounded-lg p-3 border border-gray-800">
                <div className="text-gray-500 text-xs mb-1">Website</div>
                <div className="text-indigo-400 font-medium">{company.website}</div>
              </div>
            </div>
          </div>

          {/* Live job signals */}
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Live Legal Hiring Signals
            </h3>
            {jobsLoading ? (
              <p className="text-sm text-gray-500">Checking Adzuna...</p>
            ) : jobs.length > 0 ? (
              <ul className="space-y-2">
                {jobs.map((j) => (
                  <li key={j.id} className="bg-gray-900 rounded-lg p-3 border border-gray-800">
                    <a
                      href={j.redirect_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      {j.title}
                    </a>
                    <p className="text-xs text-gray-500 mt-0.5">{j.location.display_name}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No active legal/GC postings found on Adzuna.</p>
            )}
          </div>

          {/* Outreach generator */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                AI Outreach Draft
              </h3>
              {outreach && (
                <button
                  onClick={copyOutreach}
                  className="text-xs text-gray-400 hover:text-gray-200"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              )}
            </div>

            {!outreach && (
              <button
                onClick={generateOutreach}
                disabled={outreachLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg px-4 py-2.5 transition-colors"
              >
                {outreachLoading ? "Generating..." : "Generate personalized email →"}
              </button>
            )}

            {outreach && (
              <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                {outreach}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
