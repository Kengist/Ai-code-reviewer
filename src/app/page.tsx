"use client";

import Prism from "prismjs";
import "prismjs/themes/prism.css";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-python";
import { useEffect, useState } from "react";

type ReviewResult = {
  code_quality_score?: number;
  bugs?: string[];
  security_issues?: string[];
  performance_issues?: string[];
  refactoring_suggestions?: string[];
  refactored_code?: string;
  error?: string;
};

function IssueList({ items, icon, label, accent }: { items: string[]; icon: string; label: string; accent: string }) {
  if (!items?.length) return null;

  return (
    <div className="rounded-lg border border-[var(--border)]/50 bg-[var(--surface)]/50 p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <h3 className="font-semibold text-[var(--foreground)]">{label}</h3>
        <span className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-medium ${accent}`}>{items.length}</span>
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-[var(--muted)]">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-60" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("JavaScript");
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (result?.refactored_code) {
      Prism.highlightAll();
    }
  }, [result]);

  const reviewCode = async () => {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        setResult({ error: "Invalid server response" });
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setResult({ error: data.error || "Something went wrong" });
        setLoading(false);
        return;
      }

      setResult(data);
    } catch {
      setResult({ error: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const hasIssues =
    result &&
    !result.error &&
    ((result.bugs?.length ?? 0) +
      (result.security_issues?.length ?? 0) +
      (result.performance_issues?.length ?? 0) +
      (result.refactoring_suggestions?.length ?? 0)) >
      0;

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="border-b border-[var(--border)]/30 bg-[var(--surface)]/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--accent)]/30 bg-gradient-to-br from-[var(--accent)]/20 to-[var(--accent-muted)]/20">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-[var(--accent)]" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)]">AI Code Reviewer</h1>
              <p className="text-sm text-[var(--muted)]">Professional analysis powered by AI</p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* Input Section */}
        <section className="mb-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <label className="text-sm font-medium text-[var(--muted)]">Language</label>
            <select
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>JavaScript</option>
              <option>TypeScript</option>
              <option>Python</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--code-bg)] shadow-lg">
            <div className="flex items-center gap-2 border-b border-[var(--border)]/50 bg-[var(--surface)]/80 px-4 py-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--error)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--warning)]" />
              <span className="h-2 w-2 rounded-full bg-[var(--success)]" />
              <span className="ml-2 text-xs text-[var(--muted)]">{language}</span>
            </div>
            <textarea
              className="min-h-[280px] w-full resize-y bg-transparent p-5 font-mono text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/60 focus:outline-none"
              rows={14}
              placeholder="Paste your code here for a comprehensive review..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
            />
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button
              onClick={reviewCode}
              disabled={loading || !code.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-muted)] to-[var(--accent)] px-6 py-3 font-semibold text-white shadow-lg shadow-[var(--accent)]/25 transition-all hover:brightness-110 hover:shadow-[var(--accent)]/40 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
            >
              {loading ? (
                <>
                  <svg className="h-5 w-5 animate-spin-slow" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" strokeDasharray="32" strokeDashoffset="12" />
                  </svg>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                  <span>Review Code</span>
                </>
              )}
            </button>
            {!code.trim() && <span className="text-sm text-[var(--muted)]">Enter code above to get started</span>}
          </div>
        </section>

        {/* Results */}
        {result && (
          <section className="animate-fade-in space-y-6">
            {result.error ? (
              <div className="rounded-xl border border-[var(--error)]/30 bg-[var(--error)]/10 p-6">
                <div className="flex items-center gap-2 text-[var(--error)]">
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <h2 className="font-semibold">Error</h2>
                </div>
                <p className="mt-2 text-[var(--foreground)]">{result.error}</p>
              </div>
            ) : (
              <>
                {/* Score Card */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-lg font-semibold text-[var(--foreground)]">Review Result</h2>
                    {result.code_quality_score != null && (
                      <div
                          className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold ${
                            result.code_quality_score >= 8
                              ? "bg-[var(--success)]/20 text-[var(--success)]"
                              : result.code_quality_score >= 5
                                ? "bg-[var(--warning)]/20 text-[var(--warning)]"
                                : "bg-[var(--error)]/20 text-[var(--error)]"
                          }`}
                        >
                          {result.code_quality_score}/10
                      </div>
                    )}
                  </div>

                  {/* Issue Grid */}
                  {hasIssues && (
                    <div className="mb-8 grid gap-4 sm:grid-cols-2">
                      <IssueList items={result.bugs ?? []} icon="🐛" label="Bugs" accent="bg-[var(--error)]/20 text-[var(--error)]" />
                      <IssueList items={result.security_issues ?? []} icon="🔒" label="Security" accent="bg-[var(--warning)]/20 text-[var(--warning)]" />
                      <IssueList items={result.performance_issues ?? []} icon="⚡" label="Performance" accent="bg-amber-500/20 text-amber-400" />
                      <IssueList items={result.refactoring_suggestions ?? []} icon="✨" label="Refactoring" accent="bg-[var(--accent)]/20 text-[var(--accent)]" />
                    </div>
                  )}

                  {!hasIssues && result.code_quality_score != null && (
                    <p className="mb-6 rounded-lg border border-[var(--success)]/30 bg-[var(--success)]/10 p-4 text-sm text-[var(--success)]">
                      No significant issues found. Great job!
                    </p>
                  )}

                  {/* Refactored Code */}
                  {result.refactored_code && (
                    <div>
                      <h3 className="mb-3 font-semibold text-[var(--foreground)]">Refactored Code</h3>
                      <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--code-bg)] p-5 font-mono text-sm">
                        <code className={`language-${language.toLowerCase()}`}>{result.refactored_code}</code>
                      </pre>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
