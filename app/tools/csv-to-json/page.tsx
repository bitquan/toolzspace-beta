"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, FileText, Upload } from "lucide-react";

export default function CSVToJSONPage() {
  const [csv, setCSV] = useState("");
  const [json, setJSON] = useState("");
  const [error, setError] = useState("");
  const [delimiter, setDelimiter] = useState(",");
  const [hasHeaders, setHasHeaders] = useState(true);
  const [copied, setCopied] = useState(false);

  const parseCSV = (csvText: string) => {
    try {
      setError("");

      if (!csvText.trim()) {
        setJSON("");
        return;
      }

      const lines = csvText.trim().split("\n");
      if (lines.length === 0) {
        setJSON("[]");
        return;
      }

      // Parse first line as headers or generate column names
      const headers = hasHeaders
        ? lines[0].split(delimiter).map((h) => h.trim())
        : lines[0].split(delimiter).map((_, i) => `column${i + 1}`);

      // Parse data rows
      const dataStartIndex = hasHeaders ? 1 : 0;
      const data = [];

      for (let i = dataStartIndex; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const values = line.split(delimiter).map((v) => v.trim());
        const row: Record<string, string | number> = {};

        headers.forEach((header, index) => {
          const value = values[index] || "";
          // Try to parse as number
          const numValue = parseFloat(value);
          row[header] = !isNaN(numValue) && value !== "" ? numValue : value;
        });

        data.push(row);
      }

      setJSON(JSON.stringify(data, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error parsing CSV");
      setJSON("");
    }
  };

  const handleCSVChange = (value: string) => {
    setCSV(value);
    parseCSV(value);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCSV(text);
      parseCSV(text);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const copyToClipboard = () => {
    if (json) {
      navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const downloadJSON = () => {
    if (!json) return;
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const loadExample = () => {
    const example = `name,age,city,country
John Doe,28,New York,USA
Jane Smith,34,London,UK
Bob Johnson,45,Toronto,Canada
Alice Williams,29,Sydney,Australia`;
    setCSV(example);
    parseCSV(example);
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
            <FileText className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">CSV to JSON Converter</h1>
          </div>
          <p className="text-white/60 text-lg">
            Convert CSV data to JSON format with customizable options.
          </p>
        </div>

        {/* Options */}
        <div className="mb-6 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-white/80">
              Delimiter:
            </label>
            <select
              value={delimiter}
              onChange={(e) => {
                setDelimiter(e.target.value);
                parseCSV(csv);
              }}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value="\t">Tab</option>
              <option value="|">Pipe (|)</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasHeaders}
              onChange={(e) => {
                setHasHeaders(e.target.checked);
                parseCSV(csv);
              }}
              className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
            />
            <span className="text-sm text-white/80">First row is headers</span>
          </label>

          <button
            onClick={loadExample}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Load Example
          </button>

          <label className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all cursor-pointer text-sm flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Upload CSV
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Editor & Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* CSV Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
              <FileText className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium">CSV Input</span>
            </div>
            <textarea
              value={csv}
              onChange={(e) => handleCSVChange(e.target.value)}
              placeholder="Paste or type CSV data here...&#10;&#10;Example:&#10;name,age,city&#10;John Doe,28,New York&#10;Jane Smith,34,London"
              className="w-full h-[600px] px-4 py-3 bg-transparent text-white placeholder-white/40 focus:outline-none resize-none font-mono text-sm"
            />
          </div>

          {/* JSON Output */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-medium">JSON Output</span>
              </div>
              {json && (
                <div className="flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
                    title="Copy to clipboard"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={downloadJSON}
                    className="px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all text-xs font-medium"
                  >
                    Download
                  </button>
                </div>
              )}
            </div>
            <div className="h-[600px] px-4 py-3 overflow-auto">
              {error ? (
                <div className="text-red-400 text-sm font-mono">{error}</div>
              ) : json ? (
                <pre className="text-white/90 font-mono text-sm">{json}</pre>
              ) : (
                <div className="text-white/40 text-sm">
                  JSON output will appear here...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
          <h3 className="text-base font-semibold text-white/80">How to Use</h3>
          <div className="space-y-2">
            <p>
              <strong className="text-white/80">1. Choose delimiter:</strong>{" "}
              Select the character that separates values in your CSV (comma,
              semicolon, tab, or pipe).
            </p>
            <p>
              <strong className="text-white/80">2. Headers:</strong> Enable
              &quot;First row is headers&quot; if your CSV has column names in
              the first row. If disabled, columns will be named column1,
              column2, etc.
            </p>
            <p>
              <strong className="text-white/80">3. Input CSV:</strong> Paste
              your CSV data or upload a file. The tool will automatically
              convert it to JSON format.
            </p>
            <p>
              <strong className="text-white/80">4. Export:</strong> Copy the
              JSON to clipboard or download it as a file.
            </p>
            <p>
              <strong className="text-white/80">Note:</strong> Numeric values
              are automatically detected and converted to numbers. Empty values
              are preserved as empty strings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
