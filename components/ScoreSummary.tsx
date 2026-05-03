"use client";

import { AIResult } from "@/lib/score";

interface Props {
  productName: string;
  results: {
    claude: AIResult;
    openai: AIResult;
    gemini: AIResult;
  };
}

const aiLabels: Record<string, string> = {
  claude: "Claude (Anthropic)",
  openai: "GPT-4o (OpenAI)",
  gemini: "Gemini (Google)",
};

export default function ScoreSummary({ productName, results }: Props) {
  const entries = (["claude", "openai", "gemini"] as const).map((key) => ({
    key,
    label: aiLabels[key],
    ...results[key],
  }));

  const sorted = [...entries].sort((a, b) => b.score - a.score);
  const winner = sorted[0];
  const bestFor = winner.score > 0 ? winner.label : null;

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-6 mb-8">
      <h2 className="text-lg font-bold text-gray-800 mb-4">
        Summary — <span className="text-indigo-600">&ldquo;{productName}&rdquo;</span>
      </h2>

      {bestFor ? (
        <p className="text-sm text-gray-600 mb-4">
          Your product ranks best on{" "}
          <span className="font-semibold text-indigo-700">{bestFor}</span> with a score of{" "}
          <span className="font-semibold">{winner.score}/100</span>.
        </p>
      ) : (
        <p className="text-sm text-red-600 mb-4 font-medium">
          Your product was not mentioned by any AI. Consider updating your content strategy.
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-indigo-100">
              <th className="pb-2 pr-4">AI Engine</th>
              <th className="pb-2 pr-4">Score</th>
              <th className="pb-2 pr-4">Verdict</th>
              <th className="pb-2">Position</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((item, i) => (
              <tr key={item.key} className="border-b border-indigo-50 last:border-0">
                <td className="py-2 pr-4 font-medium text-gray-700">
                  {i === 0 && item.score > 0 && (
                    <span className="mr-1 text-yellow-500">&#9733;</span>
                  )}
                  {item.label}
                </td>
                <td className="py-2 pr-4 font-bold text-gray-900">{item.score}/100</td>
                <td className="py-2 pr-4">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      item.verdict === "Strong presence"
                        ? "bg-green-100 text-green-700"
                        : item.verdict === "Weak presence"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {item.verdict}
                  </span>
                </td>
                <td className="py-2 capitalize text-gray-500">
                  {item.mentionPosition === "none" ? "—" : item.mentionPosition}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
