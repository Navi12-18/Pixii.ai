export interface AIResult {
  response: string;
  score: number;
  verdict: "Strong presence" | "Weak presence" | "Not mentioned";
  mentionPosition: "high" | "medium" | "low" | "none";
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function scoreResponse(productName: string, response: string): AIResult {
  const lowerResponse = response.toLowerCase();
  const lowerProduct = productName.toLowerCase().trim();
  const compactResponse = lowerResponse.replace(/\s+/g, "");
  const compactProduct = lowerProduct.replace(/\s+/g, "");
  const mentioned =
    lowerProduct.length > 0 &&
    (lowerResponse.includes(lowerProduct) ||
      (compactProduct.length >= 2 && compactResponse.includes(compactProduct)));

  if (!mentioned) {
    return {
      response,
      score: 0,
      verdict: "Not mentioned",
      mentionPosition: "none",
    };
  }

  let idx = lowerResponse.indexOf(lowerProduct);
  if (idx === -1 && compactProduct.length >= 2 && compactResponse.includes(compactProduct)) {
    const ci = compactResponse.indexOf(compactProduct);
    let nonSpace = 0;
    for (let i = 0; i < lowerResponse.length; i++) {
      if (/\s/.test(lowerResponse[i])) continue;
      if (nonSpace === ci) {
        idx = i;
        break;
      }
      nonSpace++;
    }
    if (idx === -1) idx = 0;
  }
  const third = lowerResponse.length / 3;

  let mentionPosition: "high" | "medium" | "low";
  let positionScore: number;

  if (idx < third) {
    mentionPosition = "high";
    positionScore = 60;
  } else if (idx < third * 2) {
    mentionPosition = "medium";
    positionScore = 30;
  } else {
    mentionPosition = "low";
    positionScore = 10;
  }

  const literalMentions = (
    lowerResponse.match(new RegExp(escapeRegExp(lowerProduct), "g")) || []
  ).length;
  const compactMentions =
    compactProduct.length >= 2
      ? (compactResponse.match(new RegExp(escapeRegExp(compactProduct), "g")) || []).length
      : 0;
  const mentions = Math.max(literalMentions, compactMentions);
  const frequencyBonus = Math.min(mentions * 5, 20);

  const score = Math.min(positionScore + frequencyBonus + 20, 100);
  const verdict: AIResult["verdict"] = score >= 60 ? "Strong presence" : "Weak presence";

  return { response, score, verdict, mentionPosition };
}
