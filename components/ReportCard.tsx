"use client";

import { AIResult } from "@/lib/score";
import { stripMarkdownForDisplay } from "@/lib/stripMarkdownForDisplay";

interface Props {
  aiName: string;
  aiColor: string;
  result: AIResult;
}

const verdictColors = {
  "Strong presence": "bg-green-100 text-green-800 border-green-300",
  "Weak presence": "bg-yellow-100 text-yellow-800 border-yellow-300",
  "Not mentioned": "bg-red-100 text-red-800 border-red-300",
};

const scoreBarColors = {
  "Strong presence": "bg-green-500",
  "Weak presence": "bg-yellow-500",
  "Not mentioned": "bg-red-400",
};

export default function ReportCard({ aiName, aiColor, result }: Props) {
  return (
    <div className="flex flex-col bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className={`${aiColor} px-5 py-4`}>
        <h3 className="text-white font-bold text-lg">{aiName}</h3>
      </div>

      {/* Score */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-gray-500 font-medium">AEO Score</span>
          <span className="text-2xl font-extrabold text-gray-900">{result.score}/100</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full transition-all duration-700 ${scoreBarColors[result.verdict]}`}
            style={{ width: `${result.score}%` }}
          />
        </div>
      </div>

      {/* Verdict badge */}
      <div className="px-5 pb-4">
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${verdictColors[result.verdict]}`}
        >
          {result.verdict}
        </span>
        {result.mentionPosition !== "none" && (
          <span className="ml-2 text-xs text-gray-400">
            Mentioned{" "}
            {result.mentionPosition === "high"
              ? "early"
              : result.mentionPosition === "medium"
              ? "mid-response"
              : "late"}
          </span>
        )}
      </div>

      {/* Response text */}
      <div className="px-5 pb-5 flex-1">
        <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">
          Full AI Response
        </p>
        <div className="bg-gray-50 rounded-xl p-3 max-h-64 overflow-y-auto text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
          {stripMarkdownForDisplay(result.response)}
        </div>
      </div>
    </div>
  );
}
