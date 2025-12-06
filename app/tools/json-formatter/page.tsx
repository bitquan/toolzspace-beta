"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, AlertCircle, FileJson } from "lucide-react";

export default function JSONFormatterPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [indent, setIndent] = useState(2);

  const formatJSON = (text: string) => {
    if (!text.trim()) {
      setOutput("");
      setError("");
      return;
    }

    try {
      const parsed = JSON.parse(text);
      const formatted = JSON.stringify(parsed, null, indent);
      setOutput(formatted);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON");
      setOutput("");
    }
  };

  const minifyJSON = () => {
    if (!input.trim()) return;

    try {
      const parsed = JSON.parse(input);
      const minified = JSON.stringify(parsed);
      setOutput(minified);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON");
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const clearAll = () => {
    setInput("");
    setOutput("");
    setError("");
  };

  const loadExample = () => {
    const example = {
      name: "John Doe",
      email: "john@example.com",
      age: 30,
      address: {
        street: "123 Main St",
        city: "New York",
        country: "USA",
      },
      hobbies: ["reading", "coding", "gaming"],
      active: true,
    };
    setInput(JSON.stringify(example));
    formatJSON(JSON.stringify(example));
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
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
            <FileJson className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">JSON Formatter</h1>
          </div>
          <p className="text-white/60 text-lg">
            Format, validate, and beautify JSON data instantly.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <button
            onClick={() => formatJSON(input)}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all"
          >
            Format
          </button>
          <button
            onClick={minifyJSON}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
          >
            Minify
          </button>
          <button
            onClick={loadExample}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
          >
            Load Example
          </button>
          <button
            onClick={clearAll}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-red-400"
          >
            Clear
          </button>

          <div className="ml-auto flex items-center gap-2">
            <label htmlFor="indent" className="text-sm text-white/60">
              Indent:
            </label>
            <select
              id="indent"
              value={indent}
              onChange={(e) => setIndent(Number(e.target.value))}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
              <option value={8}>8 spaces</option>
            </select>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-medium mb-1">Invalid JSON</p>
              <p className="text-red-400/80 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-white/80">
                Input JSON
              </label>
              <span className="text-xs text-white/40">
                {input.length} characters
              </span>
            </div>
            <textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                formatJSON(e.target.value);
              }}
              placeholder='{"name": "John", "age": 30}'
              className="w-full h-[600px] px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all resize-none font-mono text-sm"
            />
          </div>

          {/* Output */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-white/80">
                Formatted Output
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40">
                  {output.length} characters
                </span>
                {output && (
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-purple-400 hover:text-purple-300 transition-colors"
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
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="Formatted JSON will appear here..."
              className="w-full h-[600px] px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 resize-none font-mono text-sm"
            />
          </div>
        </div>

        {/* Info */}
        <div className="mt-12 p-6 bg-white/5 border border-white/10 rounded-xl">
          <h3 className="text-lg font-semibold mb-3">Features</h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-white/60">
            <li>• Real-time JSON validation</li>
            <li>• Customizable indentation (2, 4, or 8 spaces)</li>
            <li>• Minify JSON to single line</li>
            <li>• Detailed error messages</li>
            <li>• Copy formatted output</li>
            <li>• All processing happens in your browser</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
