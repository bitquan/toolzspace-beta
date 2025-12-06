"use client";

import Link from "next/link";
import { Header } from "@/components/ui/header";
import {
  QrCode,
  FileJson,
  Binary,
  Palette,
  Ruler,
  Hash,
  Key,
  Lock,
  FileText,
  Type,
  Image,
  FileCode,
  Link2,
  Search,
  Clock,
  Globe,
  Calculator,
  LetterText,
  Code2,
  Database,
  Shield,
  Sparkles,
  Calendar,
} from "lucide-react";

const tools = [
  // MVP Tools (First 5)
  {
    id: "qr-generator",
    name: "QR Code Generator",
    icon: QrCode,
    description: "Create QR codes instantly",
    category: "Image",
    status: "active",
  },
  {
    id: "json-formatter",
    name: "JSON Formatter",
    icon: FileJson,
    description: "Format and validate JSON",
    category: "Developer",
    status: "active",
  },
  {
    id: "base64",
    name: "Base64 Encoder/Decoder",
    icon: Binary,
    description: "Encode and decode Base64",
    category: "Developer",
    status: "active",
  },
  {
    id: "color-picker",
    name: "Color Picker",
    icon: Palette,
    description: "Pick and convert colors",
    category: "Design",
    status: "active",
  },
  {
    id: "unit-converter",
    name: "Unit Converter",
    icon: Ruler,
    description: "Convert units and measurements",
    category: "Utility",
    status: "active",
  },

  // Remaining 18 Tools
  {
    id: "uuid-generator",
    name: "UUID Generator",
    icon: Hash,
    description: "Generate UUIDs and GUIDs",
    category: "Developer",
    status: "active",
  },
  {
    id: "hash-generator",
    name: "Hash Generator",
    icon: Key,
    description: "MD5, SHA-1, SHA-256 hashing",
    category: "Developer",
    status: "active",
  },
  {
    id: "password-generator",
    name: "Password Generator",
    icon: Lock,
    description: "Generate secure passwords",
    category: "Security",
    status: "active",
  },
  {
    id: "markdown-preview",
    name: "Markdown Preview",
    icon: FileText,
    description: "Preview Markdown in real-time",
    category: "Developer",
    status: "active",
  },
  {
    id: "lorem-ipsum",
    name: "Lorem Ipsum Generator",
    icon: Type,
    description: "Generate placeholder text",
    category: "Text",
    status: "active",
  },
  {
    id: "image-compressor",
    name: "Image Compressor",
    icon: Image,
    description: "Compress images",
    category: "Image",
    status: "active",
  },
  {
    id: "csv-to-json",
    name: "CSV to JSON Converter",
    icon: FileCode,
    description: "Convert CSV to JSON",
    category: "Developer",
    status: "active",
  },
  {
    id: "url-encoder",
    name: "URL Encoder/Decoder",
    icon: Link2,
    description: "Encode and decode URLs",
    category: "Developer",
    status: "active",
  },
  {
    id: "regex-tester",
    name: "Regex Tester",
    icon: Search,
    description: "Test regular expressions",
    category: "Developer",
    status: "active",
  },
  {
    id: "timestamp-converter",
    name: "Timestamp Converter",
    icon: Clock,
    description: "Convert Unix timestamps",
    category: "Developer",
    status: "active",
  },
  {
    id: "character-counter",
    name: "Character Counter",
    icon: Calculator,
    description: "Count characters and words",
    category: "Text",
    status: "active",
  },
  {
    id: "case-converter",
    name: "Case Converter",
    icon: LetterText,
    description: "Convert text case",
    category: "Text",
    status: "active",
  },
  {
    id: "html-encoder",
    name: "HTML Encoder/Decoder",
    icon: Code2,
    description: "Encode and decode HTML entities",
    category: "Developer",
    status: "active",
  },
  {
    id: "sql-formatter",
    name: "SQL Formatter",
    icon: Database,
    description: "Format SQL queries",
    category: "Developer",
    status: "active",
  },
  {
    id: "jwt-decoder",
    name: "JWT Decoder",
    icon: Shield,
    description: "Decode JWT tokens",
    category: "Developer",
    status: "active",
  },
  {
    id: "gradient-generator",
    name: "Gradient Generator",
    icon: Sparkles,
    description: "Create CSS gradients",
    category: "Design",
    status: "active",
  },
  {
    id: "cron-parser",
    name: "Cron Expression Parser",
    icon: Calendar,
    description: "Parse cron expressions",
    category: "Developer",
    status: "active",
  },
];

const categories = [
  "All",
  "Developer",
  "Design",
  "Text",
  "Image",
  "Security",
  "Network",
  "Utility",
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Free Tools
            </span>
          </h1>
          <p className="text-xl text-white/60">
            23 powerful tools, completely free. No sign-up required.
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const isComingSoon = tool.status === "coming-soon";

            return (
              <Link
                key={tool.id}
                href={isComingSoon ? "#" : `/tools/${tool.id}`}
                className={`group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 transition-all ${
                  isComingSoon
                    ? "opacity-60 cursor-not-allowed"
                    : "hover:bg-white/10 hover:border-purple-500/50 hover:scale-105"
                }`}
                onClick={(e) => isComingSoon && e.preventDefault()}
              >
                {isComingSoon && (
                  <div className="absolute top-4 right-4 px-3 py-1 text-xs font-medium bg-white/10 text-white/60 rounded-full">
                    Coming Soon
                  </div>
                )}

                <Icon
                  className={`w-12 h-12 mb-4 transition-colors ${
                    isComingSoon
                      ? "text-white/40"
                      : "text-purple-400 group-hover:text-pink-400"
                  }`}
                />

                <h3 className="text-xl font-semibold mb-2">{tool.name}</h3>
                <p className="text-white/60 text-sm mb-4">{tool.description}</p>

                {!isComingSoon && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/40">
                      {tool.category}
                    </span>
                    <span className="text-sm font-medium text-purple-400 group-hover:text-pink-400">
                      Try it →
                    </span>
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Info Box */}
        <div className="mt-16 p-6 bg-purple-500/10 border border-purple-500/20 rounded-xl">
          <h3 className="text-lg font-semibold mb-3">
            ✨ All Tools Are Free Forever
          </h3>
          <ul className="space-y-2 text-sm text-white/60">
            <li>• No sign-up or registration required</li>
            <li>• All processing happens in your browser</li>
            <li>• Your data never leaves your device</li>
            <li>• Open source and privacy-friendly</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
