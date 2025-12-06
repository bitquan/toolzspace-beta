"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Search, CheckCircle, XCircle } from "lucide-react";

interface Match {
  text: string;
  index: number;
  groups?: string[];
}

export default function RegexTesterPage() {
  const [pattern, setPattern] = useState("\\b[A-Z][a-z]+\\b");
  const [flags, setFlags] = useState("g");
  const [testString, setTestString] = useState(
    "Hello World! This is a Test String with Multiple Words."
  );
  const [matches, setMatches] = useState<Match[]>([]);
  const [error, setError] = useState("");
  const [isValid, setIsValid] = useState(true);

  useEffect(() => {
    testRegex();
  }, [pattern, flags, testString]);

  const testRegex = () => {
    try {
      if (!pattern) {
        setMatches([]);
        setError("");
        setIsValid(true);
        return;
      }

      const regex = new RegExp(pattern, flags);
      const matchArray: Match[] = [];

      if (flags.includes("g")) {
        let match;
        while ((match = regex.exec(testString)) !== null) {
          matchArray.push({
            text: match[0],
            index: match.index,
            groups: match.slice(1),
          });
          // Prevent infinite loop
          if (regex.lastIndex === match.index) {
            regex.lastIndex++;
          }
        }
      } else {
        const match = regex.exec(testString);
        if (match) {
          matchArray.push({
            text: match[0],
            index: match.index,
            groups: match.slice(1),
          });
        }
      }

      setMatches(matchArray);
      setError("");
      setIsValid(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid regular expression"
      );
      setMatches([]);
      setIsValid(false);
    }
  };

  const toggleFlag = (flag: string) => {
    if (flags.includes(flag)) {
      setFlags(flags.replace(flag, ""));
    } else {
      setFlags(flags + flag);
    }
  };

  const highlightMatches = () => {
    if (matches.length === 0) return testString;

    let result = "";
    let lastIndex = 0;

    // Sort matches by index to process them in order
    const sortedMatches = [...matches].sort((a, b) => a.index - b.index);

    sortedMatches.forEach((match, i) => {
      // Add text before match
      result += testString.slice(lastIndex, match.index);
      // Add highlighted match
      result += `<mark class="bg-purple-500/30 text-purple-300 rounded px-1">${match.text}</mark>`;
      lastIndex = match.index + match.text.length;
    });

    // Add remaining text
    result += testString.slice(lastIndex);

    return result;
  };

  const loadExample = (type: string) => {
    const examples: Record<
      string,
      { pattern: string; flags: string; test: string }
    > = {
      email: {
        pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}",
        flags: "g",
        test: "Contact us at: john@example.com or support@website.org for assistance.",
      },
      url: {
        pattern:
          "https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_\\+.~#?&//=]*)",
        flags: "g",
        test: "Check out https://www.example.com and http://test.org for more info.",
      },
      phone: {
        pattern: "\\(\\d{3}\\)\\s?\\d{3}-\\d{4}",
        flags: "g",
        test: "Call us at (555) 123-4567 or (555)987-6543 for support.",
      },
      date: {
        pattern: "\\d{4}-\\d{2}-\\d{2}",
        flags: "g",
        test: "Important dates: 2024-01-15, 2024-06-30, and 2024-12-25.",
      },
    };

    const example = examples[type];
    if (example) {
      setPattern(example.pattern);
      setFlags(example.flags);
      setTestString(example.test);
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
            <Search className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Regex Tester</h1>
          </div>
          <p className="text-white/60 text-lg">
            Test and debug regular expressions with real-time matching and
            highlighting.
          </p>
        </div>

        {/* Examples */}
        <div className="mb-6 flex flex-wrap gap-2">
          <button
            onClick={() => loadExample("email")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Email Example
          </button>
          <button
            onClick={() => loadExample("url")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            URL Example
          </button>
          <button
            onClick={() => loadExample("phone")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Phone Example
          </button>
          <button
            onClick={() => loadExample("date")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Date Example
          </button>
        </div>

        {/* Tester */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Pattern */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <label className="block text-sm font-medium text-white/80">
              Regular Expression Pattern
            </label>
            <div className="flex items-center gap-2">
              <span className="text-white/60 text-xl">/</span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter regex pattern..."
                className={`flex-1 px-4 py-3 bg-white/5 border rounded-lg text-white focus:outline-none focus:ring-2 ${
                  isValid
                    ? "border-white/10 focus:ring-purple-500/50"
                    : "border-red-500/50 focus:ring-red-500/50"
                } font-mono`}
              />
              <span className="text-white/60 text-xl">/</span>
              <input
                type="text"
                value={flags}
                onChange={(e) => setFlags(e.target.value)}
                placeholder="flags"
                className="w-24 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 font-mono"
              />
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flags.includes("g")}
                  onChange={() => toggleFlag("g")}
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                />
                <span className="text-sm text-white/80">
                  <strong>g</strong> - global
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flags.includes("i")}
                  onChange={() => toggleFlag("i")}
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                />
                <span className="text-sm text-white/80">
                  <strong>i</strong> - case insensitive
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flags.includes("m")}
                  onChange={() => toggleFlag("m")}
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                />
                <span className="text-sm text-white/80">
                  <strong>m</strong> - multiline
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flags.includes("s")}
                  onChange={() => toggleFlag("s")}
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                />
                <span className="text-sm text-white/80">
                  <strong>s</strong> - dotAll
                </span>
              </label>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                <XCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Test String */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <label className="block text-sm font-medium text-white/80">
              Test String
            </label>
            <textarea
              value={testString}
              onChange={(e) => setTestString(e.target.value)}
              placeholder="Enter test string..."
              className="w-full h-32 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            />
          </div>

          {/* Results */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Results</h3>
              <div className="flex items-center gap-2">
                {isValid && (
                  <>
                    {matches.length > 0 ? (
                      <div className="flex items-center gap-2 text-green-400">
                        <CheckCircle className="w-5 h-5" />
                        <span className="text-sm font-semibold">
                          {matches.length} match
                          {matches.length !== 1 ? "es" : ""}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-white/60">No matches</span>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Highlighted Text */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
              <div
                className="text-white/90 whitespace-pre-wrap break-words"
                dangerouslySetInnerHTML={{ __html: highlightMatches() }}
              />
            </div>

            {/* Match Details */}
            {matches.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-white/80">
                  Match Details
                </h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {matches.map((match, index) => (
                    <div
                      key={index}
                      className="p-3 bg-white/5 border border-white/10 rounded-lg text-sm"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white/60">Match {index + 1}</span>
                        <span className="text-white/60">
                          Index: {match.index}
                        </span>
                      </div>
                      <code className="text-purple-300 font-mono">
                        {match.text}
                      </code>
                      {match.groups && match.groups.length > 0 && (
                        <div className="mt-2 text-white/60">
                          <div className="text-xs mb-1">Capture Groups:</div>
                          {match.groups.map((group, i) => (
                            <div key={i} className="text-xs">
                              Group {i + 1}:{" "}
                              <code className="text-purple-300">{group}</code>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Reference */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              Quick Reference
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <strong className="text-white/80">Character Classes:</strong>
                <div className="mt-2 space-y-1 font-mono text-xs">
                  <div>\d - digit (0-9)</div>
                  <div>\w - word character (a-z, A-Z, 0-9, _)</div>
                  <div>\s - whitespace</div>
                  <div>. - any character</div>
                  <div>[abc] - any of a, b, or c</div>
                  <div>[^abc] - not a, b, or c</div>
                </div>
              </div>
              <div>
                <strong className="text-white/80">Quantifiers:</strong>
                <div className="mt-2 space-y-1 font-mono text-xs">
                  <div>* - 0 or more</div>
                  <div>+ - 1 or more</div>
                  <div>? - 0 or 1</div>
                  <div>
                    {"{"}n{"}"} - exactly n
                  </div>
                  <div>
                    {"{"}n,{"}"} - n or more
                  </div>
                  <div>
                    {"{"}n,m{"}"} - between n and m
                  </div>
                </div>
              </div>
              <div>
                <strong className="text-white/80">Anchors:</strong>
                <div className="mt-2 space-y-1 font-mono text-xs">
                  <div>^ - start of string</div>
                  <div>$ - end of string</div>
                  <div>\b - word boundary</div>
                  <div>\B - not word boundary</div>
                </div>
              </div>
              <div>
                <strong className="text-white/80">Groups:</strong>
                <div className="mt-2 space-y-1 font-mono text-xs">
                  <div>(abc) - capturing group</div>
                  <div>(?:abc) - non-capturing group</div>
                  <div>a|b - a or b</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
