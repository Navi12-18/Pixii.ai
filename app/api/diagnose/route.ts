import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/claude";
import { callOpenAI } from "@/lib/openai";
import { callGemini } from "@/lib/gemini";
import { buildDiagnosticUserMessage } from "@/lib/diagnosticPrompt";
import { scoreResponse } from "@/lib/score";

export async function POST(req: NextRequest) {
  try {
    const { query, productName } = await req.json();

    if (!query || !productName) {
      return NextResponse.json(
        { error: "query and productName are required" },
        { status: 400 }
      );
    }

    const userMessage = buildDiagnosticUserMessage(query, productName);

    const [claudeText, openaiText, geminiText] = await Promise.all([
      callClaude(userMessage),
      callOpenAI(userMessage),
      callGemini(userMessage),
    ]);

    const results = {
      claude: scoreResponse(productName, claudeText),
      openai: scoreResponse(productName, openaiText),
      gemini: scoreResponse(productName, geminiText),
    };

    return NextResponse.json(results);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch AI responses" },
      { status: 500 }
    );
  }
}
