export interface AIResult {
  response: string;
  score: number;
  verdict: "Strong presence" | "Weak presence" | "Not mentioned";
  mentionPosition: "high" | "medium" | "low" | "none";
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** First numbered list item `1.` / `1)` and optional following `2.` / `2)` start (exclusive end of item 1). */
function listBoundaries(text: string): { firstStart: number; secondStart: number } | null {
  const reFirst = /(?:^|\n)\s*(?:\*\*)?\s*1[\.)]\s*(?:\*\*)?/;
  const m1 = text.match(reFirst);
  if (!m1 || m1.index === undefined) return null;
  const firstStart = m1.index;
  const afterFirst = text.slice(firstStart + m1[0].length);
  const reSecond = /\n\s*(?:\*\*)?\s*2[\.)]\s*(?:\*\*)?/;
  const sub = afterFirst.search(reSecond);
  const secondStart = sub === -1 ? -1 : firstStart + m1[0].length + sub;
  return { firstStart, secondStart };
}

function isInFirstRecommendation(idx: number, text: string): boolean {
  const bounds = listBoundaries(text);
  if (!bounds) return false;
  const { firstStart, secondStart } = bounds;
  if (idx < firstStart) return false;
  if (secondStart === -1) return true;
  return idx < secondStart;
}

function mentionCount(
  lowerResponse: string,
  compactResponse: string,
  lowerProduct: string,
  compactProduct: string
): number {
  const literalMentions = (
    lowerResponse.match(new RegExp(escapeRegExp(lowerProduct), "g")) || []
  ).length;
  const compactMentions =
    compactProduct.length >= 2
      ? (compactResponse.match(new RegExp(escapeRegExp(compactProduct), "g")) || []).length
      : 0;
  return Math.max(literalMentions, compactMentions);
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

  const len = lowerResponse.length;
  const third = len / 3;
  const mentions = mentionCount(lowerResponse, compactResponse, lowerProduct, compactProduct);

  let mentionPosition: "high" | "medium" | "low";
  if (idx < third) mentionPosition = "high";
  else if (idx < third * 2) mentionPosition = "medium";
  else mentionPosition = "low";

  const inFirst = isInFirstRecommendation(idx, response);
  let score: number;

  if (inFirst) {
    const bounds = listBoundaries(response)!;
    const { firstStart, secondStart } = bounds;
    const spanEnd = secondStart === -1 ? response.length : secondStart;
    const span = Math.max(spanEnd - firstStart, 1);
    const rel = (idx - firstStart) / span;
    const earlyInFirstBonus = (1 - Math.min(Math.max(rel, 0), 1)) * 8;
    const repeatBonus = Math.min(Math.max(mentions - 1, 0) * 2, 7);
    score = Math.min(Math.round(90 + earlyInFirstBonus + repeatBonus), 100);
  } else {
    const t = Math.max(third, 1e-6);
    if (idx < third) {
      score = Math.round(70 + (1 - idx / t) * 10);
      score = Math.min(score, 80);
    } else if (idx < third * 2) {
      const midSpan = t;
      const progress = (idx - third) / Math.max(midSpan, 1e-6);
      score = Math.round(55 - progress * 15);
      score = Math.min(Math.max(score, 40), 55);
    } else {
      const tail = Math.max(len - third * 2, 1e-6);
      const progress = (idx - third * 2) / tail;
      score = Math.round(35 - progress * 15);
      score = Math.min(Math.max(score, 20), 35);
    }
  }

  const verdict: AIResult["verdict"] = score >= 60 ? "Strong presence" : "Weak presence";

  return { response, score, verdict, mentionPosition };
}
