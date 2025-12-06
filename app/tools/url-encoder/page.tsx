"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Link as LinkIcon } from "lucide-react";

export default function URLEncoderPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);

  const handleConvert = (
    value: string,
    conversionMode: "encode" | "decode"
  ) => {
    try {
      if (!value) {
        setOutput("");
        return;
      }

      if (conversionMode === "encode") {
        setOutput(encodeURIComponent(value));
      } else {
        setOutput(decodeURIComponent(value));
      }
    } catch (error) {
      setOutput("Error: Invalid input for decoding");
    }
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    handleConvert(value, mode);
    setCopied(false);
  };

  const handleModeChange = (newMode: "encode" | "decode") => {
    setMode(newMode);
    handleConvert(input, newMode);
    setCopied(false);
  };

  const swap = () => {
    setInput(output);
    const newMode = mode === "encode" ? "decode" : "encode";
    setMode(newMode);
    handleConvert(output, newMode);
    setCopied(false);
  };

  const copyToClipboard = () => {
    if (output) {
      navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const loadExample = () => {
    const examples = {
      encode: "https://example.com/search?q=hello world&lang=en",
      decode:
        "https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world%26lang%3Den",
    };
    const example = examples[mode];
    setInput(example);
    handleConvert(example, mode);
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
            <LinkIcon className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">URL Encoder / Decoder</h1>
          </div>
          <p className="text-white/60 text-lg">
            Encode or decode URLs and query strings for safe web transmission.
          </p>
        </div>

        {/* Converter */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Mode Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => handleModeChange("encode")}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all ${
                mode === "encode"
                  ? "bg-gradient-to-r from-purple-500 to-pink-500"
                  : "bg-white/5 border border-white/10 hover:bg-white/10"
              }`}
            >
              Encode
            </button>
            <button
              onClick={() => handleModeChange("decode")}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all ${
                mode === "decode"
                  ? "bg-gradient-to-r from-purple-500 to-pink-500"
                  : "bg-white/5 border border-white/10 hover:bg-white/10"
              }`}
            >
              Decode
            </button>
          </div>

          {/* Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white/80">
                {mode === "encode" ? "Original URL" : "Encoded URL"}
              </label>
              <button
                onClick={loadExample}
                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-xs"
              >
                Load Example
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={
                mode === "encode"
                  ? "Enter URL or text to encode...\n\nExample:\nhttps://example.com/search?q=hello world&lang=en"
                  : "Enter encoded URL to decode...\n\nExample:\nhttps%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world%26lang%3Den"
              }
              className="w-full h-40 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none font-mono text-sm"
            />
          </div>

          {/* Swap Button */}
          {output && (
            <div className="flex justify-center">
              <button
                onClick={swap}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all font-semibold"
              >
                ↕ Swap & Switch Mode
              </button>
            </div>
          )}

          {/* Output */}
          {output && (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-white/80">
                  {mode === "encode" ? "Encoded URL" : "Decoded URL"}
                </label>
                <button
                  onClick={copyToClipboard}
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
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                <code className="text-white/90 font-mono text-sm break-all whitespace-pre-wrap">
                  {output}
                </code>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              About URL Encoding
            </h3>
            <div className="space-y-3">
              <p>
                URL encoding (also known as percent-encoding) converts
                characters into a format that can be transmitted over the
                Internet. URLs can only contain certain characters from the
                ASCII character set.
              </p>
              <p>
                <strong className="text-white/80">Common encodings:</strong>
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 font-mono text-xs">
                <div>Space → %20</div>
                <div>! → %21</div>
                <div># → %23</div>
                <div>$ → %24</div>
                <div>& → %26</div>
                <div>= → %3D</div>
                <div>? → %3F</div>
                <div>@ → %40</div>
                <div>/ → %2F</div>
              </div>
              <p>
                <strong className="text-white/80">Use cases:</strong> Query
                parameters, form data, API requests, sharing URLs with special
                characters, and any time you need to include reserved characters
                in a URL.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
