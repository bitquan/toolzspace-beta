"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, FileText } from "lucide-react";

export default function LoremIpsumPage() {
  const [text, setText] = useState("");
  const [count, setCount] = useState(5);
  const [type, setType] = useState<"paragraphs" | "sentences" | "words">(
    "paragraphs"
  );
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [copied, setCopied] = useState(false);

  const loremWords = [
    "lorem",
    "ipsum",
    "dolor",
    "sit",
    "amet",
    "consectetur",
    "adipiscing",
    "elit",
    "sed",
    "do",
    "eiusmod",
    "tempor",
    "incididunt",
    "ut",
    "labore",
    "et",
    "dolore",
    "magna",
    "aliqua",
    "enim",
    "ad",
    "minim",
    "veniam",
    "quis",
    "nostrud",
    "exercitation",
    "ullamco",
    "laboris",
    "nisi",
    "aliquip",
    "ex",
    "ea",
    "commodo",
    "consequat",
    "duis",
    "aute",
    "irure",
    "in",
    "reprehenderit",
    "voluptate",
    "velit",
    "esse",
    "cillum",
    "fugiat",
    "nulla",
    "pariatur",
    "excepteur",
    "sint",
    "occaecat",
    "cupidatat",
    "non",
    "proident",
    "sunt",
    "culpa",
    "qui",
    "officia",
    "deserunt",
    "mollit",
    "anim",
    "id",
    "est",
    "laborum",
    "vitae",
    "elementum",
    "tempus",
    "egestas",
    "vulputate",
    "sapien",
    "nec",
    "sagittis",
    "aliquam",
    "malesuada",
    "bibendum",
    "arcu",
    "porttitor",
    "leo",
    "integer",
    "mus",
    "mauris",
    "pharetra",
    "massa",
    "placerat",
    "duis",
    "ultricies",
    "lacus",
    "cursus",
    "risus",
    "viverra",
    "accumsan",
    "tortor",
    "posuere",
    "ac",
    "at",
    "erat",
    "pellentesque",
  ];

  const generateWord = () => {
    return loremWords[Math.floor(Math.random() * loremWords.length)];
  };

  const generateSentence = () => {
    const length = Math.floor(Math.random() * 10) + 8; // 8-17 words
    const words = [];
    for (let i = 0; i < length; i++) {
      words.push(generateWord());
    }
    const sentence = words.join(" ");
    return sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".";
  };

  const generateParagraph = () => {
    const sentenceCount = Math.floor(Math.random() * 4) + 4; // 4-7 sentences
    const sentences = [];
    for (let i = 0; i < sentenceCount; i++) {
      sentences.push(generateSentence());
    }
    return sentences.join(" ");
  };

  const generate = () => {
    let result = "";

    if (type === "words") {
      const words = [];
      for (let i = 0; i < count; i++) {
        words.push(generateWord());
      }
      result = words.join(" ");
      if (startWithLorem && count >= 2) {
        result = "Lorem ipsum " + result.split(" ").slice(2).join(" ");
      }
      result = result.charAt(0).toUpperCase() + result.slice(1) + ".";
    } else if (type === "sentences") {
      const sentences = [];
      for (let i = 0; i < count; i++) {
        sentences.push(generateSentence());
      }
      result = sentences.join(" ");
      if (startWithLorem) {
        result =
          "Lorem ipsum dolor sit amet, " +
          result.charAt(0).toLowerCase() +
          result.slice(1);
      }
    } else {
      // paragraphs
      const paragraphs = [];
      for (let i = 0; i < count; i++) {
        paragraphs.push(generateParagraph());
      }
      result = paragraphs.join("\n\n");
      if (startWithLorem && count > 0) {
        const firstParagraph = paragraphs[0];
        paragraphs[0] =
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit. " +
          firstParagraph;
        result = paragraphs.join("\n\n");
      }
    }

    setText(result);
    setCopied(false);
  };

  const copyToClipboard = () => {
    if (text) {
      navigator.clipboard.writeText(text);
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
            <FileText className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Lorem Ipsum Generator</h1>
          </div>
          <p className="text-white/60 text-lg">
            Generate placeholder text for your designs and mockups.
          </p>
        </div>

        {/* Generator */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Options */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Generate
                </label>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(
                      e.target.value as "paragraphs" | "sentences" | "words"
                    )
                  }
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  <option value="paragraphs">Paragraphs</option>
                  <option value="sentences">Sentences</option>
                  <option value="words">Words</option>
                </select>
              </div>

              {/* Count */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Count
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

            {/* Options */}
            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={startWithLorem}
                  onChange={(e) => setStartWithLorem(e.target.checked)}
                  className="w-4 h-4 rounded bg-white/5 border-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
                />
                <span className="text-white/80">
                  Start with &quot;Lorem ipsum...&quot;
                </span>
              </label>
            </div>

            {/* Generate Button */}
            <button
              onClick={generate}
              className="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all font-semibold"
            >
              Generate Lorem Ipsum
            </button>
          </div>

          {/* Result */}
          {text && (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Generated Text</h3>
                <button
                  onClick={copyToClipboard}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2"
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

              <div className="p-4 bg-white/5 border border-white/10 rounded-lg max-h-[500px] overflow-y-auto">
                <p className="text-white/80 whitespace-pre-wrap leading-relaxed">
                  {text}
                </p>
              </div>

              <div className="flex items-center gap-4 text-sm text-white/60">
                <span>{text.split(" ").length} words</span>
                <span>•</span>
                <span>{text.length} characters</span>
                {type === "paragraphs" && (
                  <>
                    <span>•</span>
                    <span>{text.split("\n\n").length} paragraphs</span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              About Lorem Ipsum
            </h3>
            <p>
              Lorem Ipsum is placeholder text commonly used in the graphic,
              print, and publishing industries for previewing layouts and visual
              mockups. It has been the industry&apos;s standard dummy text since
              the 1500s.
            </p>
            <p>
              The text is derived from sections 1.10.32 and 1.10.33 of &quot;de
              Finibus Bonorum et Malorum&quot; (The Extremes of Good and Evil)
              by Cicero, written in 45 BC. The passage uses a Latin text that
              has been altered and randomized to create meaningless but
              Latin-looking text.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
