"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Database } from "lucide-react";
import { format } from "sql-formatter";

export default function SQLFormatterPage() {
  const [sql, setSQL] = useState("");
  const [formatted, setFormatted] = useState("");
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("sql");
  const [indentSize, setIndentSize] = useState(2);
  const [uppercase, setUppercase] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatSQL = (sqlText: string) => {
    try {
      if (!sqlText.trim()) {
        setFormatted("");
        setError("");
        return;
      }

      const result = format(sqlText, {
        language: language as any,
        tabWidth: indentSize,
        keywordCase: uppercase ? "upper" : "lower",
        linesBetweenQueries: 2,
      });

      setFormatted(result);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error formatting SQL");
      setFormatted("");
    }
  };

  const handleSQLChange = (value: string) => {
    setSQL(value);
    formatSQL(value);
    setCopied(false);
  };

  const copyToClipboard = () => {
    if (formatted) {
      navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const loadExample = () => {
    const example = `SELECT u.id,u.name,u.email,o.order_id,o.total FROM users u JOIN orders o ON u.id=o.user_id WHERE o.status='completed' AND o.total>100 ORDER BY o.created_at DESC LIMIT 10;`;
    setSQL(example);
    formatSQL(example);
  };

  const minifySQL = () => {
    if (!sql.trim()) return;
    const minified = sql.replace(/\s+/g, " ").trim();
    setSQL(minified);
    formatSQL(minified);
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Back Link */}
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to tools
        </Link>

        {/* Page Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-3">
            <Database className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">SQL Formatter</h1>
          </div>
          <p className="text-white/60 text-lg">
            Format and beautify SQL queries with syntax highlighting and
            indentation.
          </p>
        </div>

        {/* Options */}
        <div className="mb-6 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-white/80">
              Language:
            </label>
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                formatSQL(sql);
              }}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm"
            >
              <option value="sql">Standard SQL</option>
              <option value="mysql">MySQL</option>
              <option value="postgresql">PostgreSQL</option>
              <option value="sqlite">SQLite</option>
              <option value="tsql">T-SQL (SQL Server)</option>
              <option value="plsql">PL/SQL (Oracle)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-white/80">Indent:</label>
            <select
              value={indentSize}
              onChange={(e) => {
                setIndentSize(parseInt(e.target.value));
                formatSQL(sql);
              }}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm"
            >
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
              <option value="8">8 spaces</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => {
                setUppercase(e.target.checked);
                formatSQL(sql);
              }}
              className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
            />
            <span className="text-sm text-white/80">Uppercase keywords</span>
          </label>

          <button
            onClick={loadExample}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Load Example
          </button>

          <button
            onClick={minifySQL}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Minify
          </button>
        </div>

        {/* Editor & Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SQL Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
              <Database className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium">SQL Input</span>
            </div>
            <textarea
              value={sql}
              onChange={(e) => handleSQLChange(e.target.value)}
              placeholder="Paste or type SQL query here...&#10;&#10;Example:&#10;SELECT * FROM users WHERE id = 1;"
              className="w-full h-[600px] px-4 py-3 bg-transparent text-white placeholder-white/40 focus:outline-none resize-none font-mono text-sm"
            />
          </div>

          {/* Formatted Output */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-medium">Formatted SQL</span>
              </div>
              {formatted && (
                <button
                  onClick={copyToClipboard}
                  className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all text-xs font-medium flex items-center gap-2"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="h-[600px] px-4 py-3 overflow-auto">
              {error ? (
                <div className="text-red-400 text-sm font-mono">{error}</div>
              ) : formatted ? (
                <pre className="text-white/90 font-mono text-sm">
                  {formatted}
                </pre>
              ) : (
                <div className="text-white/40 text-sm">
                  Formatted SQL will appear here...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
          <h3 className="text-base font-semibold text-white/80">Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <strong className="text-white/80">Formatting:</strong>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li>Auto-indent nested queries</li>
                <li>Align keywords and clauses</li>
                <li>Line breaks for readability</li>
                <li>Consistent spacing</li>
              </ul>
            </div>
            <div>
              <strong className="text-white/80">Supported SQL Dialects:</strong>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li>Standard SQL</li>
                <li>MySQL, PostgreSQL, SQLite</li>
                <li>T-SQL (Microsoft SQL Server)</li>
                <li>PL/SQL (Oracle)</li>
              </ul>
            </div>
          </div>
          <p>
            <strong className="text-white/80">Use cases:</strong> Code review,
            debugging, documentation, learning SQL, sharing queries with team
            members, and improving code readability.
          </p>
        </div>
      </div>
    </div>
  );
}
