"use client";

import { useState } from "react";

interface Props {
  onSubmit: (query: string, productName: string) => void;
  loading: boolean;
}

const EXAMPLE_QUERIES = [
  "best magnesium supplement for seniors",
  "top protein powder for muscle gain",
  "best collagen powder for skin",
  "most effective vitamin D supplement",
  "best omega-3 fish oil capsules",
];

export default function SearchForm({ onSubmit, loading }: Props) {
  const [query, setQuery] = useState("");
  const [productName, setProductName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && productName.trim()) {
      onSubmit(query.trim(), productName.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Search query
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='e.g. "best magnesium supplement for seniors"'
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-800 bg-white shadow-sm text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Your product / brand name
          </label>
          <input
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder='e.g. "Nature Made"'
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-gray-800 bg-white shadow-sm text-sm"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading || !query.trim() || !productName.trim()}
          className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold text-sm transition-colors shadow-md"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Querying Claude, GPT-4 &amp; Gemini...
            </span>
          ) : (
            "Run AEO Diagnostic"
          )}
        </button>
      </div>

      {/* Example chips */}
      <div className="mt-4">
        <p className="text-xs text-gray-400 mb-2 text-center">Try an example query:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {EXAMPLE_QUERIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQuery(q)}
              className="px-3 py-1.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium border border-indigo-100 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
