"use client";

import { useState } from "react";
import SearchForm from "@/components/SearchForm";
import ReportCard from "@/components/ReportCard";
import ScoreSummary from "@/components/ScoreSummary";
import { AIResult } from "@/lib/score";

interface DiagnoseResults {
  claude: AIResult;
  openai: AIResult;
  gemini: AIResult;
}

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<DiagnoseResults | null>(null);
  const [lastProduct, setLastProduct] = useState("");

  const handleSubmit = async (query: string, productName: string) => {
    setLoading(true);
    setError(null);
    setResults(null);
    setLastProduct(productName);

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, productName }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Something went wrong");
      }

      const data = await res.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
      {/* Hero */}
      <div className="text-center px-4 pt-16 pb-10">
        <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-4 border border-indigo-200">
          AEO Diagnostic Tool
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-3 leading-tight">
          How does AI talk about
          <br />
          <span className="text-indigo-600">your product?</span>
        </h1>
        <p className="text-gray-500 text-base max-w-lg mx-auto">
          Ask a shopping query and see how Claude, GPT-4, and Gemini respond — and whether your
          brand shows up.
        </p>
      </div>

      {/* Form */}
      <div className="px-4 pb-10 flex justify-center">
        <SearchForm onSubmit={handleSubmit} loading={loading} />
      </div>

      {/* Error */}
      {error && (
        <div className="max-w-2xl mx-auto px-4 mb-8">
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-4 text-sm">
            {error}
          </div>
        </div>
      )}

      {/* Results */}
      {results && (
        <div className="max-w-6xl mx-auto px-4 pb-16">
          <ScoreSummary productName={lastProduct} results={results} />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ReportCard
              aiName="Claude"
              aiColor="bg-gradient-to-br from-orange-500 to-amber-600"
              result={results.claude}
            />
            <ReportCard
              aiName="GPT-4o"
              aiColor="bg-gradient-to-br from-emerald-500 to-teal-600"
              result={results.openai}
            />
            <ReportCard
              aiName="Gemini"
              aiColor="bg-gradient-to-br from-blue-500 to-indigo-600"
              result={results.gemini}
            />
          </div>

          <div className="text-center mt-10">
            <button
              onClick={handleReset}
              className="px-6 py-3 rounded-xl border border-indigo-200 text-indigo-600 font-semibold text-sm hover:bg-indigo-50 transition-colors"
            >
              Try another query
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
