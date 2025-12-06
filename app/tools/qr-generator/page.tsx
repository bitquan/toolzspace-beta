"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Download, Copy, Check } from "lucide-react";

export default function QRGeneratorPage() {
  const [text, setText] = useState("");
  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [copied, setCopied] = useState(false);

  const downloadQR = () => {
    const svg = document.getElementById("qr-code");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    canvas.width = size;
    canvas.height = size;

    img.onload = () => {
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = "qr-code.png";
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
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
          <h1 className="text-4xl font-bold mb-3">QR Code Generator</h1>
          <p className="text-white/60 text-lg">
            Create custom QR codes instantly. Free and client-side only.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            {/* Text Input */}
            <div>
              <label
                htmlFor="text"
                className="block text-sm font-medium text-white/80 mb-2"
              >
                Text or URL
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text, URL, or data to encode..."
                rows={4}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all resize-none"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-white/40">
                  {text.length} characters
                </span>
                {text && (
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors"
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

            {/* Size Slider */}
            <div>
              <label
                htmlFor="size"
                className="block text-sm font-medium text-white/80 mb-2"
              >
                Size: {size}px
              </label>
              <input
                type="range"
                id="size"
                min="128"
                max="512"
                step="64"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-r [&::-webkit-slider-thumb]:from-purple-500 [&::-webkit-slider-thumb]:to-pink-500"
              />
              <div className="flex justify-between text-xs text-white/40 mt-1">
                <span>128px</span>
                <span>512px</span>
              </div>
            </div>

            {/* Color Pickers */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="fg-color"
                  className="block text-sm font-medium text-white/80 mb-2"
                >
                  Foreground Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    id="fg-color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-12 h-12 rounded-lg cursor-pointer border border-white/10"
                  />
                  <input
                    type="text"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="bg-color"
                  className="block text-sm font-medium text-white/80 mb-2"
                >
                  Background Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    id="bg-color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-12 h-12 rounded-lg cursor-pointer border border-white/10"
                  />
                  <input
                    type="text"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>
              </div>
            </div>

            {/* Quick Examples */}
            <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <h3 className="text-sm font-semibold mb-2">Quick Examples:</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setText("https://toolz.space")}
                  className="w-full text-left px-3 py-2 text-sm bg-white/5 hover:bg-white/10 rounded border border-white/10 transition-colors"
                >
                  Website URL
                </button>
                <button
                  onClick={() => setText("mailto:hello@toolz.space")}
                  className="w-full text-left px-3 py-2 text-sm bg-white/5 hover:bg-white/10 rounded border border-white/10 transition-colors"
                >
                  Email Address
                </button>
                <button
                  onClick={() => setText("tel:+1234567890")}
                  className="w-full text-left px-3 py-2 text-sm bg-white/5 hover:bg-white/10 rounded border border-white/10 transition-colors"
                >
                  Phone Number
                </button>
              </div>
            </div>
          </div>

          {/* QR Code Preview */}
          <div className="flex flex-col items-center justify-center">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
              {text ? (
                <div className="space-y-6">
                  <div
                    className="flex items-center justify-center p-8 rounded-lg"
                    style={{ backgroundColor: bgColor }}
                  >
                    <QRCodeSVG
                      id="qr-code"
                      value={text}
                      size={size}
                      bgColor={bgColor}
                      fgColor={fgColor}
                      level="H"
                      includeMargin={false}
                    />
                  </div>

                  <button
                    onClick={downloadQR}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transition-all"
                  >
                    <Download className="w-5 h-5" />
                    Download QR Code
                  </button>
                </div>
              ) : (
                <div className="w-64 h-64 flex items-center justify-center text-white/40 text-center p-8">
                  <p>Enter text or URL to generate a QR code</p>
                </div>
              )}
            </div>

            {text && (
              <div className="mt-4 text-center">
                <p className="text-sm text-white/60">
                  Error Correction: High (30%)
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="mt-12 p-6 bg-white/5 border border-white/10 rounded-xl">
          <h3 className="text-lg font-semibold mb-3">About QR Codes</h3>
          <ul className="space-y-2 text-sm text-white/60">
            <li>• QR codes can store URLs, text, contact info, and more</li>
            <li>
              • All processing happens in your browser - your data stays private
            </li>
            <li>
              • High error correction allows QR codes to work even if partially
              damaged
            </li>
            <li>• Supported by all modern smartphones and QR code readers</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
