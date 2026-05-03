import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const SYSTEM_PROMPT =
  "You are a helpful shopping assistant. Answer the user's question naturally. Recommend specific products and brands.";

export async function callClaude(userMessage: string): Promise<string> {
  const response = await client.chat.completions.create({
    model: "anthropic/claude-sonnet-4.5",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
    max_tokens: 1024,
  });
  return response.choices[0].message.content ?? "";
}
