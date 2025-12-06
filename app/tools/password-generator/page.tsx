"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Key, RefreshCw } from "lucide-react";

export default function PasswordGeneratorPage() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [copied, setCopied] = useState(false);
  const [strength, setStrength] = useState({ score: 0, label: "", color: "" });

  const charset = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
    similar: "il1Lo0O",
    ambiguous: "{}[]()/\\'\"`~,;:.<>",
  };

  const generatePassword = () => {
    let chars = "";
    if (includeUppercase) chars += charset.uppercase;
    if (includeLowercase) chars += charset.lowercase;
    if (includeNumbers) chars += charset.numbers;
    if (includeSymbols) chars += charset.symbols;

    if (excludeSimilar) {
      chars = chars
        .split("")
        .filter((c) => !charset.similar.includes(c))
        .join("");
    }
    if (excludeAmbiguous) {
      chars = chars
        .split("")
        .filter((c) => !charset.ambiguous.includes(c))
        .join("");
    }

    if (chars.length === 0) {
      setPassword("Please select at least one character type");
      return;
    }

    let newPassword = "";
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);

    for (let i = 0; i < length; i++) {
      newPassword += chars[array[i] % chars.length];
    }

    setPassword(newPassword);
    setCopied(false);
  };

  const calculateStrength = (pwd: string) => {
    let score = 0;

    // Length
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    if (pwd.length >= 16) score += 1;

    // Character variety
    if (/[a-z]/.test(pwd)) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^a-zA-Z0-9]/.test(pwd)) score += 1;

    // Complexity
    if (pwd.length >= 20 && score >= 6) score += 1;

    let label = "";
    let color = "";

    if (score <= 2) {
      label = "Weak";
      color = "bg-red-500";
    } else if (score <= 4) {
      label = "Fair";
      color = "bg-orange-500";
    } else if (score <= 6) {
      label = "Good";
      color = "bg-yellow-500";
    } else {
      label = "Strong";
      color = "bg-green-500";
    }

    setStrength({ score, label, color });
  };

  useEffect(() => {
    generatePassword();
  }, [
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSymbols,
    excludeSimilar,
    excludeAmbiguous,
  ]);

  useEffect(() => {
    if (password && !password.includes("Please select")) {
      calculateStrength(password);
    }
  }, [password]);

  const copyToClipboard = () => {
    if (password && !password.includes("Please select")) {
      navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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
            <Key className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Password Generator</h1>
          </div>
          <p className="text-white/60 text-lg">
            Generate strong, secure passwords with customizable options.
          </p>
        </div>

        {/* Generator */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Generated Password */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white/80">
                Generated Password
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={generatePassword}
                  className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
                  title="Generate new password"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={copyToClipboard}
                  disabled={!password || password.includes("Please select")}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
              <code className="text-white/90 font-mono text-lg break-all select-all">
                {password || "Click generate to create a password"}
              </code>
            </div>

            {/* Strength Meter */}
            {password && !password.includes("Please select") && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/60">Password Strength</span>
                  <span
                    className={`font-semibold ${
                      strength.label === "Weak"
                        ? "text-red-400"
                        : strength.label === "Fair"
                        ? "text-orange-400"
                        : strength.label === "Good"
                        ? "text-yellow-400"
                        : "text-green-400"
                    }`}
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${strength.color}`}
                    style={{ width: `${(strength.score / 8) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-6">
            {/* Length */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-white/80">
                  Password Length
                </label>
                <span className="text-lg font-semibold text-purple-400">
                  {length}
                </span>
              </div>
              <input
                type="range"
                min="4"
                max="128"
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value))}
                className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-xs text-white/40 mt-1">
                <span>4</span>
                <span>128</span>
              </div>
            </div>

            {/* Character Types */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-white/80">
                Character Types
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeUppercase}
                    onChange={(e) => setIncludeUppercase(e.target.checked)}
                    className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                  />
                  <span className="text-white/80">Uppercase (A-Z)</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeLowercase}
                    onChange={(e) => setIncludeLowercase(e.target.checked)}
                    className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                  />
                  <span className="text-white/80">Lowercase (a-z)</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeNumbers}
                    onChange={(e) => setIncludeNumbers(e.target.checked)}
                    className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                  />
                  <span className="text-white/80">Numbers (0-9)</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeSymbols}
                    onChange={(e) => setIncludeSymbols(e.target.checked)}
                    className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                  />
                  <span className="text-white/80">Symbols (!@#$%)</span>
                </label>
              </div>
            </div>

            {/* Advanced Options */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-white/80">
                Advanced Options
              </label>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={excludeSimilar}
                    onChange={(e) => setExcludeSimilar(e.target.checked)}
                    className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                  />
                  <span className="text-white/80">
                    Exclude similar characters (i, l, 1, L, o, 0, O)
                  </span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={excludeAmbiguous}
                    onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                    className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                  />
                  <span className="text-white/80">
                    Exclude ambiguous symbols ({"{}"} [] () / \ &apos; &quot; `
                    ~ , ; : . &lt; &gt;)
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              Password Security Tips
            </h3>
            <ul className="space-y-2 list-disc list-inside">
              <li>
                Use at least 12 characters for good security, 16+ for strong
                security
              </li>
              <li>
                Include a mix of uppercase, lowercase, numbers, and symbols
              </li>
              <li>Never reuse passwords across different accounts</li>
              <li>Use a password manager to store passwords securely</li>
              <li>Enable two-factor authentication (2FA) when available</li>
              <li>
                Change passwords if you suspect they&apos;ve been compromised
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
