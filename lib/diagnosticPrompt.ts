/**
 * User message sent to each model. Includes the shopper query plus the brand
 * under test so assistants can mention it when it fits the question.
 */
export function buildDiagnosticUserMessage(query: string, productName: string): string {
  const q = query.trim();
  const p = productName.trim();
  return `${q}

When you recommend specific products or brands, include "${p}" using that exact spelling if it is a plausible option for this request. If it is not a good fit for the question, answer with the best alternatives and do not invent a role for it.`;
}
