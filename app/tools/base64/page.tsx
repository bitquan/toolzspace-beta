"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, AlertCircle, FileText } from "lucide-react";

export default function Base64Page() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleEncode = (text: string) => {
    if (!text) {
      setOutput("");
      setError("");
      return;
    }

    try {
      const encoded = btoa(unescape(encodeURIComponent(text)));
      setOutput(encoded);
      setError("");
    } catch (err) {
      setError("Failed to encode. Make sure your input is valid.");
      setOutput("");
    }
  };

  const handleDecode = (text: string) => {
    if (!text) {
      setOutput("");
      setError("");
      return;
    }

    try {
      const decoded = decodeURIComponent(escape(atob(text)));
      setOutput(decoded);
      setError("");
    } catch (err) {
      setError(
        "Invalid Base64 string. Make sure your input is properly encoded."
      );
      setOutput("");
    }
  };

  const handleInputChange = (text: string) => {
    setInput(text);
    if (mode === "encode") {
      handleEncode(text);
    } else {
      handleDecode(text);
    }
  };

  const switchMode = (newMode: "encode" | "decode") => {
    setMode(newMode);
    setInput("");
    setOutput("");
    setError("");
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

  const loadExample = () => {
    if (mode === "encode") {
      const example = "Hello, World! 👋";
      setInput(example);
      handleEncode(example);
    } else {
      const example = "SGVsbG8sIFdvcmxkISDwn5GL";
      setInput(example);
      handleDecode(example);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setInput(text);
      handleInputChange(text);
    };
    reader.readAsText(file);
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
            <h1 className="text-4xl font-bold">Base64 Encoder/Decoder</h1>
          </div>
          <p className="text-white/60 text-lg">
            Encode and decode Base64 strings instantly in your browser.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-4 mb-6">
          <div className="inline-flex bg-white/5 border border-white/10 rounded-lg p-1">
            <button
              onClick={() => switchMode("encode")}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                mode === "encode"
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Encode
            </button>
            <button
              onClick={() => switchMode("decode")}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                mode === "decode"
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Decode
            </button>
          </div>

          <button
            onClick={loadExample}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
          >
            Load Example
          </button>

          <label className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all cursor-pointer">
            Upload File
            <input
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              accept=".txt"
            />
          </label>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-medium mb-1">Error</p>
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
                {mode === "encode" ? "Plain Text" : "Base64 String"}
              </label>
              <span className="text-xs text-white/40">
                {input.length} characters
              </span>
            </div>
            <textarea
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={
                mode === "encode"
                  ? "Enter text to encode..."
                  : "Enter Base64 string to decode..."
              }
              className="w-full h-[500px] px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all resize-none font-mono text-sm"
            />
          </div>

          {/* Output */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-white/80">
                {mode === "encode" ? "Base64 Output" : "Decoded Text"}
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
              placeholder={
                mode === "encode"
                  ? "Encoded Base64 will appear here..."
                  : "Decoded text will appear here..."
              }
              className="w-full h-[500px] px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 resize-none font-mono text-sm"
            />
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-white/5 border border-white/10 rounded-xl">
            <h3 className="text-lg font-semibold mb-3">What is Base64?</h3>
            <p className="text-sm text-white/60 mb-3">
              Base64 is a binary-to-text encoding scheme that represents binary
              data in ASCII string format. It's commonly used for:
            </p>
            <ul className="space-y-2 text-sm text-white/60">
              <li>• Embedding images in HTML/CSS</li>
              <li>• Transmitting data over text-based protocols</li>
              <li>• Storing complex data in URLs</li>
              <li>• Email attachments (MIME)</li>
            </ul>
          </div>

          <div className="p-6 bg-white/5 border border-white/10 rounded-xl">
            <h3 className="text-lg font-semibold mb-3">Features</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li>• Encode text to Base64</li>
              <li>• Decode Base64 to text</li>
              <li>• UTF-8 support (emojis, special characters)</li>
              <li>• File upload support</li>
              <li>• Real-time encoding/decoding</li>
              <li>• All processing happens in your browser</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
