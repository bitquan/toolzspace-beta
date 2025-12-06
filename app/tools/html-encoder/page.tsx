"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Code } from "lucide-react";

export default function HTMLEncoderPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);

  const htmlEntities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "/": "&#x2F;",
  };

  const encodeHTML = (text: string): string => {
    return text.replace(/[&<>"'\/]/g, (char) => htmlEntities[char] || char);
  };

  const decodeHTML = (text: string): string => {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = text;
    return textarea.value;
  };

  const handleConvert = (
    value: string,
    conversionMode: "encode" | "decode"
  ) => {
    if (!value) {
      setOutput("");
      return;
    }

    try {
      if (conversionMode === "encode") {
        setOutput(encodeHTML(value));
      } else {
        setOutput(decodeHTML(value));
      }
    } catch (error) {
      setOutput("Error: Invalid input");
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
      encode:
        '<div class="example">\n  <p>Hello & welcome to "HTML" encoding!</p>\n  <a href="/path">Link</a>\n</div>',
      decode:
        "&lt;div class=&quot;example&quot;&gt;\n  &lt;p&gt;Hello &amp; welcome to &quot;HTML&quot; encoding!&lt;/p&gt;\n  &lt;a href=&quot;/path&quot;&gt;Link&lt;/a&gt;\n&lt;/div&gt;",
    };
    const example = examples[mode];
    setInput(example);
    handleConvert(example, mode);
  };

  const commonEntities = [
    { char: "&", entity: "&amp;", name: "Ampersand" },
    { char: "<", entity: "&lt;", name: "Less than" },
    { char: ">", entity: "&gt;", name: "Greater than" },
    { char: '"', entity: "&quot;", name: "Double quote" },
    { char: "'", entity: "&#39;", name: "Single quote" },
    { char: "/", entity: "&#x2F;", name: "Forward slash" },
    { char: " ", entity: "&nbsp;", name: "Non-breaking space" },
    { char: "©", entity: "&copy;", name: "Copyright" },
    { char: "®", entity: "&reg;", name: "Registered trademark" },
    { char: "™", entity: "&trade;", name: "Trademark" },
    { char: "€", entity: "&euro;", name: "Euro sign" },
    { char: "£", entity: "&pound;", name: "Pound sign" },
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
            <Code className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">HTML Encoder / Decoder</h1>
          </div>
          <p className="text-white/60 text-lg">
            Encode special characters to HTML entities or decode them back to
            text.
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
                {mode === "encode" ? "Plain Text" : "HTML Entities"}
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
                  ? 'Enter text with special characters to encode...\n\nExample:\n<div class="example">Hello & welcome!</div>'
                  : "Enter HTML entities to decode...\n\nExample:\n&lt;div class=&quot;example&quot;&gt;Hello &amp; welcome!&lt;/div&gt;"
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
                  {mode === "encode" ? "HTML Entities" : "Plain Text"}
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
              <div className="p-4 bg-white/5 border border-white/10 rounded-lg max-h-60 overflow-y-auto">
                <code className="text-white/90 font-mono text-sm break-all whitespace-pre-wrap">
                  {output}
                </code>
              </div>
            </div>
          )}

          {/* Common Entities Reference */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-white/80">
              Common HTML Entities
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {commonEntities.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-lg text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl text-white/90 font-mono w-8 text-center">
                      {item.char}
                    </span>
                    <span className="text-white/60">{item.name}</span>
                  </div>
                  <code className="text-purple-300 font-mono text-xs">
                    {item.entity}
                  </code>
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              About HTML Encoding
            </h3>
            <div className="space-y-3">
              <p>
                HTML encoding (or HTML entity encoding) converts special
                characters into their HTML entity equivalents. This is essential
                for displaying reserved characters as plain text in HTML
                documents.
              </p>
              <p>
                <strong className="text-white/80">Why encode HTML?</strong>
              </p>
              <ul className="space-y-1 list-disc list-inside">
                <li>
                  Prevent XSS (Cross-Site Scripting) attacks by escaping user
                  input
                </li>
                <li>
                  Display code snippets without the browser interpreting them as
                  HTML
                </li>
                <li>
                  Properly display special characters like &lt;, &gt;, &amp;,
                  and quotes
                </li>
                <li>Ensure text is rendered correctly across all browsers</li>
              </ul>
              <p>
                <strong className="text-white/80">Types of entities:</strong>{" "}
                Named entities (&amp;amp;) and numeric entities (&amp;#38;).
                Named entities are more readable but not all special characters
                have named equivalents.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
