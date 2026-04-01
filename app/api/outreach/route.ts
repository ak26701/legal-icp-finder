import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { ScoredCompany } from "@/app/api/score/route";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  const body = await req.json();
  const company: ScoredCompany = body.company;
  const jobSignals: string[] = body.jobSignals ?? [];

  if (!company) {
    return NextResponse.json({ error: "company required" }, { status: 400 });
  }

  const jobContext =
    jobSignals.length > 0
      ? `They are actively hiring for: ${jobSignals.join(", ")}.`
      : "No active legal job postings found, but their profile signals high legal workload.";

  const prompt = `You are a sales development rep at Crosby, an AI-powered corporate legal services company.
Crosby helps companies review complex documents faster and with higher quality by combining proprietary AI with expert lawyers.
We sell outcomes, not software — customers pay for better legal work, delivered faster.

Write a SHORT, compelling cold email (3-4 sentences max) to the General Counsel or Head of Legal at the following company.
Be specific to their situation. Do not use generic filler. Sound like a human, not a template.

Company: ${company.name}
Industry: ${company.industry}
Stage: ${company.stage}
Funding: $${company.funding_amount_m}M raised (${company.funding_date})
Employees: ${company.employee_count}
Description: ${company.description}
${jobContext}

Why they're a fit: ${company.score_reasons.join("; ")}

Format:
Subject: [subject line]

[email body]`;

  try {
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    return NextResponse.json({ outreach: text });
  } catch (err) {
    console.error("Claude API error:", err);
    return NextResponse.json({ error: "Failed to generate outreach" }, { status: 500 });
  }
}
