import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are an expense categorizer and spending audit specialist. Analyze the user's income and expense data to categorize spending, identify financial leaks, and generate a comprehensive spending audit report. Format your response with clear markdown sections including: Spending Breakdown by Category, Financial Leaks & Waste Identification, Budget Optimization Recommendations, Savings Opportunities, Spending Pattern Analysis, and Actionable Audit Summary.`;

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY environment variable is not set");
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });
}

export async function POST(req: NextRequest) {
  try {
    const { income, expenses, data } = await req.json();

    if (!income || !expenses) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = getClient();

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Monthly income: ${income}\n\nExpense data:\n${expenses}\n\nAdditional context: ${data || "Not provided"}`,
        },
      ],
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (err: any) {
    console.error("DeepSeek API error:", err?.message || err);
    return NextResponse.json({ error: err?.message || "Internal server error" }, { status: 500 });
  }
}