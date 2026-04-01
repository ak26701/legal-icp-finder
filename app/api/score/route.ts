import { NextRequest, NextResponse } from "next/server";
import companies from "@/data/companies.json";

export type ScoredCompany = {
  id: string;
  name: string;
  industry: string;
  stage: string;
  funding_amount_m: number;
  funding_date: string;
  headquarters: string;
  employee_count: number;
  description: string;
  website: string;
  score: number;
  score_breakdown: {
    funding_recency: number;
    funding_size: number;
    stage_fit: number;
    industry_fit: number;
    headcount_fit: number;
  };
  score_reasons: string[];
};

const STAGE_SCORES: Record<string, number> = {
  "Series A": 70,
  "Series B": 85,
  "Series C": 100,
  "Series D": 95,
  "Series E": 80,
  "Series F": 65,
  "Series G": 55,
  "Series F+": 60,
  "Post-IPO": 40,
};

const HIGH_FIT_INDUSTRIES = [
  "fintech",
  "legal",
  "compliance",
  "healthtech",
  "health",
  "insurance",
  "biotech",
  "defense",
  "ai",
];

function scoreFundingRecency(dateStr: string): number {
  const funded = new Date(dateStr + "-01");
  const now = new Date("2026-04-01");
  const monthsAgo = (now.getFullYear() - funded.getFullYear()) * 12 + (now.getMonth() - funded.getMonth());
  if (monthsAgo <= 12) return 100;
  if (monthsAgo <= 24) return 80;
  if (monthsAgo <= 36) return 60;
  if (monthsAgo <= 48) return 40;
  return 20;
}

function scoreFundingSize(amountM: number): number {
  if (amountM >= 500) return 100;
  if (amountM >= 200) return 85;
  if (amountM >= 100) return 70;
  if (amountM >= 50) return 55;
  if (amountM >= 25) return 40;
  return 25;
}

function scoreIndustry(industry: string): number {
  const lower = industry.toLowerCase();
  if (HIGH_FIT_INDUSTRIES.some((k) => lower.includes(k))) return 100;
  return 60;
}

function scoreHeadcount(count: number): number {
  if (count >= 200 && count <= 3000) return 100;
  if (count < 200) return 65;
  return 75;
}

export async function GET(_req: NextRequest) {
  const scored: ScoredCompany[] = companies.map((c) => {
    const funding_recency = scoreFundingRecency(c.funding_date);
    const funding_size = scoreFundingSize(c.funding_amount_m);
    const stage_fit = STAGE_SCORES[c.stage] ?? 50;
    const industry_fit = scoreIndustry(c.industry);
    const headcount_fit = scoreHeadcount(c.employee_count);

    const score = Math.round(
      funding_recency * 0.25 +
      funding_size * 0.2 +
      stage_fit * 0.25 +
      industry_fit * 0.2 +
      headcount_fit * 0.1
    );

    const reasons: string[] = [];
    if (funding_recency >= 80) reasons.push(`Funded ${c.funding_date} — actively scaling`);
    if (stage_fit >= 85) reasons.push(`${c.stage} is the sweet spot for legal ops investment`);
    if (industry_fit === 100) reasons.push(`${c.industry} carries high contract/compliance volume`);
    if (headcount_fit === 100) reasons.push(`${c.employee_count} employees — large enough for legal infra needs`);
    if (c.funding_amount_m >= 100) reasons.push(`$${c.funding_amount_m}M raise signals rapid deal/partnership activity`);

    return {
      ...c,
      score,
      score_breakdown: { funding_recency, funding_size, stage_fit, industry_fit, headcount_fit },
      score_reasons: reasons,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  return NextResponse.json({ companies: scored });
}
