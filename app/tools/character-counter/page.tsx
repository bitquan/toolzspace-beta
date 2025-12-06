"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, FileText, Copy, Check } from "lucide-react";

export default function CharacterCounterPage() {
  const [text, setText] = useState("");
  const [stats, setStats] = useState({
    characters: 0,
    charactersNoSpaces: 0,
    words: 0,
    sentences: 0,
    paragraphs: 0,
    lines: 0,
    readingTime: 0,
    speakingTime: 0,
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    calculateStats(text);
  }, [text]);

  const calculateStats = (input: string) => {
    // Characters
    const characters = input.length;
    const charactersNoSpaces = input.replace(/\s/g, "").length;

    // Words
    const words = input.trim() === "" ? 0 : input.trim().split(/\s+/).length;

    // Sentences (split by . ! ? followed by space or end)
    const sentences =
      input.trim() === ""
        ? 0
        : input.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;

    // Paragraphs (split by double newline or more)
    const paragraphs =
      input.trim() === ""
        ? 0
        : input.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;

    // Lines
    const lines = input === "" ? 0 : input.split("\n").length;

    // Reading time (average 200 words per minute)
    const readingTime = Math.ceil(words / 200);

    // Speaking time (average 150 words per minute)
    const speakingTime = Math.ceil(words / 150);

    setStats({
      characters,
      charactersNoSpaces,
      words,
      sentences,
      paragraphs,
      lines,
      readingTime,
      speakingTime,
    });
  };

  const copyStats = () => {
    const statsText = `
Character Count Statistics
==========================
Characters: ${stats.characters}
Characters (no spaces): ${stats.charactersNoSpaces}
Words: ${stats.words}
Sentences: ${stats.sentences}
Paragraphs: ${stats.paragraphs}
Lines: ${stats.lines}
Reading Time: ${stats.readingTime} min
Speaking Time: ${stats.speakingTime} min
    `.trim();

    navigator.clipboard.writeText(statsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadExample = () => {
    const example = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.`;
    setText(example);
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
            <FileText className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Character Counter</h1>
          </div>
          <p className="text-white/60 text-lg">
            Count characters, words, sentences, and analyze text statistics.
          </p>
        </div>

        {/* Counter */}
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Text Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white/80">
                Enter Text
              </label>
              <div className="flex gap-2">
                <button
                  onClick={loadExample}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-xs"
                >
                  Load Example
                </button>
                <button
                  onClick={() => setText("")}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-xs"
                >
                  Clear
                </button>
              </div>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste your text here..."
              className="w-full h-64 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            />
          </div>

          {/* Statistics */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Statistics</h3>
              <button
                onClick={copyStats}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2 text-sm"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Stats
                  </>
                )}
              </button>
            </div>

            {/* Main Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-gradient-to-br from-purple-500/10 to-transparent border border-white/10 rounded-xl">
                <div className="text-3xl font-bold text-purple-400 mb-1">
                  {stats.characters}
                </div>
                <div className="text-sm text-white/60">Characters</div>
              </div>
              <div className="p-4 bg-gradient-to-br from-pink-500/10 to-transparent border border-white/10 rounded-xl">
                <div className="text-3xl font-bold text-pink-400 mb-1">
                  {stats.charactersNoSpaces}
                </div>
                <div className="text-sm text-white/60">
                  Characters (no spaces)
                </div>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-500/10 to-transparent border border-white/10 rounded-xl">
                <div className="text-3xl font-bold text-blue-400 mb-1">
                  {stats.words}
                </div>
                <div className="text-sm text-white/60">Words</div>
              </div>
              <div className="p-4 bg-gradient-to-br from-green-500/10 to-transparent border border-white/10 rounded-xl">
                <div className="text-3xl font-bold text-green-400 mb-1">
                  {stats.sentences}
                </div>
                <div className="text-sm text-white/60">Sentences</div>
              </div>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                <div className="text-xl font-bold text-white/90 mb-1">
                  {stats.paragraphs}
                </div>
                <div className="text-xs text-white/60">Paragraphs</div>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                <div className="text-xl font-bold text-white/90 mb-1">
                  {stats.lines}
                </div>
                <div className="text-xs text-white/60">Lines</div>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                <div className="text-xl font-bold text-white/90 mb-1">
                  {stats.readingTime}
                </div>
                <div className="text-xs text-white/60">Reading Time (min)</div>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                <div className="text-xl font-bold text-white/90 mb-1">
                  {stats.speakingTime}
                </div>
                <div className="text-xs text-white/60">Speaking Time (min)</div>
              </div>
            </div>

            {/* Detailed Analysis */}
            {text && (
              <div className="pt-4 border-t border-white/10">
                <h4 className="text-sm font-semibold text-white/80 mb-3">
                  Detailed Analysis
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between p-2 bg-white/5 rounded">
                    <span className="text-white/60">Average Word Length:</span>
                    <span className="text-white/90 font-mono">
                      {stats.words > 0
                        ? (stats.charactersNoSpaces / stats.words).toFixed(2)
                        : 0}{" "}
                      chars
                    </span>
                  </div>
                  <div className="flex justify-between p-2 bg-white/5 rounded">
                    <span className="text-white/60">
                      Average Sentence Length:
                    </span>
                    <span className="text-white/90 font-mono">
                      {stats.sentences > 0
                        ? (stats.words / stats.sentences).toFixed(2)
                        : 0}{" "}
                      words
                    </span>
                  </div>
                  <div className="flex justify-between p-2 bg-white/5 rounded">
                    <span className="text-white/60">Words per Paragraph:</span>
                    <span className="text-white/90 font-mono">
                      {stats.paragraphs > 0
                        ? (stats.words / stats.paragraphs).toFixed(2)
                        : 0}
                    </span>
                  </div>
                  <div className="flex justify-between p-2 bg-white/5 rounded">
                    <span className="text-white/60">Whitespace Ratio:</span>
                    <span className="text-white/90 font-mono">
                      {stats.characters > 0
                        ? (
                            ((stats.characters - stats.charactersNoSpaces) /
                              stats.characters) *
                            100
                          ).toFixed(1)
                        : 0}
                      %
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              How It Works
            </h3>
            <div className="space-y-2">
              <p>
                <strong className="text-white/80">Characters:</strong> Total
                number of characters including spaces and punctuation.
              </p>
              <p>
                <strong className="text-white/80">Words:</strong> Text segments
                separated by whitespace. Hyphenated words count as one word.
              </p>
              <p>
                <strong className="text-white/80">Sentences:</strong> Detected
                by periods, exclamation marks, and question marks.
              </p>
              <p>
                <strong className="text-white/80">Reading Time:</strong>{" "}
                Estimated based on average reading speed of 200 words per
                minute.
              </p>
              <p>
                <strong className="text-white/80">Speaking Time:</strong>{" "}
                Estimated based on average speaking pace of 150 words per
                minute.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
