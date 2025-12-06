"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, RefreshCw, Check, Hash } from "lucide-react";

export default function UUIDGeneratorPage() {
  const [uuids, setUuids] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [version, setVersion] = useState<"v4" | "v1">("v4");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [uppercase, setUppercase] = useState(false);
  const [includeHyphens, setIncludeHyphens] = useState(true);

  const generateUUIDv4 = (): string => {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  const generateUUIDv1 = (): string => {
    const timestamp = new Date().getTime();
    const randomPart = Math.random().toString(16).substring(2, 15);
    const timestampHex = timestamp.toString(16).padStart(16, "0");

    return `${timestampHex.substring(8)}-${timestampHex.substring(
      4,
      8
    )}-1${timestampHex.substring(1, 4)}-${randomPart.substring(
      0,
      4
    )}-${randomPart.substring(4, 16)}`;
  };

  const formatUUID = (uuid: string): string => {
    let formatted = uuid;
    if (!includeHyphens) {
      formatted = uuid.replace(/-/g, "");
    }
    if (uppercase) {
      formatted = formatted.toUpperCase();
    }
    return formatted;
  };

  const generateUUIDs = () => {
    const newUUIDs = Array.from({ length: count }, () => {
      const uuid = version === "v4" ? generateUUIDv4() : generateUUIDv1();
      return formatUUID(uuid);
    });
    setUuids(newUUIDs);
    setCopiedIndex(null);
  };

  const copyToClipboard = (uuid: string, index: number) => {
    navigator.clipboard.writeText(uuid);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyAll = () => {
    navigator.clipboard.writeText(uuids.join("\n"));
    setCopiedIndex(-1);
    setTimeout(() => setCopiedIndex(null), 2000);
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
            <Hash className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">UUID Generator</h1>
          </div>
          <p className="text-white/60 text-lg">
            Generate universally unique identifiers (UUIDs) instantly.
          </p>
        </div>

        {/* Generator Controls */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Options */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Version */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  UUID Version
                </label>
                <select
                  value={version}
                  onChange={(e) => setVersion(e.target.value as "v4" | "v1")}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  <option value="v4">Version 4 (Random)</option>
                  <option value="v1">Version 1 (Timestamp)</option>
                </select>
              </div>

              {/* Count */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Number of UUIDs
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={count}
                  onChange={(e) =>
                    setCount(
                      Math.max(1, Math.min(100, parseInt(e.target.value) || 1))
                    )
                  }
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
            </div>

            {/* Formatting Options */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={uppercase}
                  onChange={(e) => setUppercase(e.target.checked)}
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                />
                <span className="text-white/80">Uppercase</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeHyphens}
                  onChange={(e) => setIncludeHyphens(e.target.checked)}
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                />
                <span className="text-white/80">Include hyphens</span>
              </label>
            </div>

            {/* Generate Button */}
            <button
              onClick={generateUUIDs}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all font-semibold flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              Generate UUID{count > 1 ? "s" : ""}
            </button>
          </div>

          {/* Results */}
          {uuids.length > 0 && (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Generated UUIDs</h3>
                <button
                  onClick={copyAll}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all flex items-center gap-2 text-sm"
                >
                  {copiedIndex === -1 ? (
                    <>
                      <Check className="w-4 h-4 text-green-400" />
                      Copied all!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy all
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {uuids.map((uuid, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-lg group hover:bg-white/10 transition-all"
                  >
                    <code className="font-mono text-sm text-white/90">
                      {uuid}
                    </code>
                    <button
                      onClick={() => copyToClipboard(uuid, index)}
                      className="p-2 rounded-lg hover:bg-white/10 transition-all flex-shrink-0"
                      title="Copy to clipboard"
                    >
                      {copiedIndex === index ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white/60 group-hover:text-white" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              About UUIDs
            </h3>
            <div className="space-y-3">
              <p>
                <strong className="text-white/80">Version 4 (Random):</strong>{" "}
                Generated using random or pseudo-random numbers. Most commonly
                used version with 122 random bits.
              </p>
              <p>
                <strong className="text-white/80">
                  Version 1 (Timestamp):
                </strong>{" "}
                Generated using a timestamp and a MAC address. Includes
                time-based ordering but may reveal system information.
              </p>
              <p>
                <strong className="text-white/80">Format:</strong> Standard UUID
                format is 8-4-4-4-12 hexadecimal digits (e.g.,
                550e8400-e29b-41d4-a716-446655440000).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
