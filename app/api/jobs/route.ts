import { NextRequest, NextResponse } from "next/server";

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;

const LEGAL_QUERIES = ["general counsel", "legal operations", "legal ops"];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const company = searchParams.get("company");

  if (!company) {
    return NextResponse.json({ error: "company param required" }, { status: 400 });
  }

  if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
    return NextResponse.json({ error: "Adzuna API keys not configured" }, { status: 500 });
  }

  try {
    const results = await Promise.all(
      LEGAL_QUERIES.map(async (query) => {
        const url = new URL(
          `https://api.adzuna.com/v1/api/jobs/us/search/1`
        );
        url.searchParams.set("app_id", ADZUNA_APP_ID);
        url.searchParams.set("app_key", ADZUNA_APP_KEY);
        url.searchParams.set("what", query);
        url.searchParams.set("company", company);
        url.searchParams.set("results_per_page", "3");
        url.searchParams.set("content-type", "application/json");

        const res = await fetch(url.toString());
        if (!res.ok) return [];
        const data = await res.json();
        return (data.results || []) as AdzunaJob[];
      })
    );

    const jobs: AdzunaJob[] = results.flat();
    const seen = new Set<string>();
    const unique = jobs.filter((j) => {
      if (seen.has(j.id)) return false;
      seen.add(j.id);
      return true;
    });

    return NextResponse.json({ jobs: unique, count: unique.length });
  } catch (err) {
    console.error("Adzuna fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 });
  }
}

interface AdzunaJob {
  id: string;
  title: string;
  company: { display_name: string };
  location: { display_name: string };
  created: string;
  redirect_url: string;
}
