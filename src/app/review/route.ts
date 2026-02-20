import OpenAI from "openai";
import { NextResponse } from "next/server";
import { ratelimit } from "@/lib/ratelimit";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await ratelimit.limit(ip);

  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const { code, language } = await req.json();

    if (!code) {
      return NextResponse.json(
        { error: "Code is required." },
        { status: 400 }
      );
    }

    const prompt = `
You are a senior software engineer performing a professional code review.

Analyze the following ${language} code and return STRICT JSON with this exact structure:

{
  "code_quality_score": number (1-10),
  "bugs": [],
  "security_issues": [],
  "performance_issues": [],
  "refactoring_suggestions": [],
  "refactored_code": ""
}

Be critical and realistic. Return ONLY valid JSON.

Code:
${code}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error("Empty AI response");
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : content.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (parseErr) {
      console.error("JSON parse error:", parseErr);
      throw new Error("AI returned invalid format. Please try again.");
    }

    return NextResponse.json(parsed);

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("REVIEW ERROR:", error);

    if (message.includes("API key") || message.includes("OpenAI")) {
      return NextResponse.json(
        { error: "OpenAI API error. Check your API key and try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
