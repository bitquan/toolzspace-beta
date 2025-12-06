"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Type } from "lucide-react";

type CaseType =
  | "lowercase"
  | "uppercase"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"
  | "dot"
  | "path"
  | "alternating";

export default function CaseConverterPage() {
  const [input, setInput] = useState(
    "Hello World! This is a SAMPLE Text for case CONVERSION."
  );
  const [copied, setCopied] = useState<CaseType | null>(null);

  const convertCase = (text: string, caseType: CaseType): string => {
    if (!text) return "";

    switch (caseType) {
      case "lowercase":
        return text.toLowerCase();

      case "uppercase":
        return text.toUpperCase();

      case "title":
        return text
          .toLowerCase()
          .replace(/\b\w/g, (char) => char.toUpperCase());

      case "sentence":
        return text
          .toLowerCase()
          .replace(/(^\w|\.\s+\w)/g, (char) => char.toUpperCase());

      case "camel": {
        const words = text.toLowerCase().match(/[a-z0-9]+/gi) || [];
        return words
          .map((word, i) =>
            i === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)
          )
          .join("");
      }

      case "pascal": {
        const words = text.toLowerCase().match(/[a-z0-9]+/gi) || [];
        return words
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join("");
      }

      case "snake": {
        const words = text.toLowerCase().match(/[a-z0-9]+/gi) || [];
        return words.join("_");
      }

      case "kebab": {
        const words = text.toLowerCase().match(/[a-z0-9]+/gi) || [];
        return words.join("-");
      }

      case "constant": {
        const words = text.toUpperCase().match(/[A-Z0-9]+/gi) || [];
        return words.join("_");
      }

      case "dot": {
        const words = text.toLowerCase().match(/[a-z0-9]+/gi) || [];
        return words.join(".");
      }

      case "path": {
        const words = text.toLowerCase().match(/[a-z0-9]+/gi) || [];
        return words.join("/");
      }

      case "alternating": {
        return text
          .split("")
          .map((char, i) =>
            i % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
          )
          .join("");
      }

      default:
        return text;
    }
  };

  const copyToClipboard = (text: string, caseType: CaseType) => {
    navigator.clipboard.writeText(text);
    setCopied(caseType);
    setTimeout(() => setCopied(null), 2000);
  };

  const cases: {
    type: CaseType;
    label: string;
    description: string;
    example: string;
  }[] = [
    {
      type: "lowercase",
      label: "lowercase",
      description: "All characters in lowercase",
      example: "hello world",
    },
    {
      type: "uppercase",
      label: "UPPERCASE",
      description: "All characters in uppercase",
      example: "HELLO WORLD",
    },
    {
      type: "title",
      label: "Title Case",
      description: "First letter of each word capitalized",
      example: "Hello World",
    },
    {
      type: "sentence",
      label: "Sentence case",
      description: "First letter of each sentence capitalized",
      example: "Hello world. This is a sentence.",
    },
    {
      type: "camel",
      label: "camelCase",
      description: "First word lowercase, subsequent words capitalized",
      example: "helloWorldExample",
    },
    {
      type: "pascal",
      label: "PascalCase",
      description: "All words capitalized, no spaces",
      example: "HelloWorldExample",
    },
    {
      type: "snake",
      label: "snake_case",
      description: "Words separated by underscores",
      example: "hello_world_example",
    },
    {
      type: "kebab",
      label: "kebab-case",
      description: "Words separated by hyphens",
      example: "hello-world-example",
    },
    {
      type: "constant",
      label: "CONSTANT_CASE",
      description: "Uppercase with underscores",
      example: "HELLO_WORLD_EXAMPLE",
    },
    {
      type: "dot",
      label: "dot.case",
      description: "Words separated by dots",
      example: "hello.world.example",
    },
    {
      type: "path",
      label: "path/case",
      description: "Words separated by forward slashes",
      example: "hello/world/example",
    },
    {
      type: "alternating",
      label: "aLtErNaTiNg CaSe",
      description: "Alternating character case",
      example: "hElLo WoRlD",
    },
  ];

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
            <Type className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Case Converter</h1>
          </div>
          <p className="text-white/60 text-lg">
            Convert text between different letter cases and naming conventions.
          </p>
        </div>

        {/* Converter */}
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <label className="text-sm font-medium text-white/80">
              Enter Text
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type or paste your text here..."
              className="w-full h-32 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            />
          </div>

          {/* Conversions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cases.map((caseOption) => {
              const converted = convertCase(input, caseOption.type);
              return (
                <div
                  key={caseOption.type}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-5 space-y-3 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold mb-1">
                        {caseOption.label}
                      </h3>
                      <p className="text-xs text-white/60 mb-2">
                        {caseOption.description}
                      </p>
                      <div className="text-xs text-white/40 font-mono mb-2">
                        Example: {caseOption.example}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        copyToClipboard(converted, caseOption.type)
                      }
                      className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all flex-shrink-0"
                      title="Copy to clipboard"
                    >
                      {copied === caseOption.type ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white/60" />
                      )}
                    </button>
                  </div>
                  <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                    <code className="text-sm text-white/90 break-all">
                      {converted}
                    </code>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              Common Use Cases
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <strong className="text-white/80">Programming:</strong>
                <ul className="mt-2 space-y-1 list-disc list-inside text-xs">
                  <li>camelCase - JavaScript/Java variables</li>
                  <li>PascalCase - Class names, React components</li>
                  <li>snake_case - Python variables, database columns</li>
                  <li>CONSTANT_CASE - Constants, environment variables</li>
                  <li>kebab-case - URLs, CSS classes, file names</li>
                </ul>
              </div>
              <div>
                <strong className="text-white/80">Writing:</strong>
                <ul className="mt-2 space-y-1 list-disc list-inside text-xs">
                  <li>Title Case - Headings, article titles</li>
                  <li>Sentence case - Standard text, documentation</li>
                  <li>lowercase - Casual text, tags</li>
                  <li>UPPERCASE - Emphasis, acronyms</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
