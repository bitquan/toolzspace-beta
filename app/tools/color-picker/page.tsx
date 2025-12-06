"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Palette } from "lucide-react";

export default function ColorPickerPage() {
  const [color, setColor] = useState("#8B63D2");
  const [hex, setHex] = useState("#8B63D2");
  const [rgb, setRgb] = useState({ r: 139, g: 99, b: 210 });
  const [hsl, setHsl] = useState({ h: 264, s: 56, l: 61 });
  const [copied, setCopied] = useState("");

  useEffect(() => {
    updateFormats(color);
  }, [color]);

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 0, g: 0, b: 0 };
  };

  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0,
      s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          break;
        case g:
          h = ((b - r) / d + 2) / 6;
          break;
        case b:
          h = ((r - g) / d + 4) / 6;
          break;
      }
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  };

  const updateFormats = (hexColor: string) => {
    setHex(hexColor);
    const rgbColor = hexToRgb(hexColor);
    setRgb(rgbColor);
    const hslColor = rgbToHsl(rgbColor.r, rgbColor.g, rgbColor.b);
    setHsl(hslColor);
  };

  const copyToClipboard = async (text: string, format: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(format);
      setTimeout(() => setCopied(""), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const presetColors = [
    "#8B63D2",
    "#E91E63",
    "#F44336",
    "#FF9800",
    "#FFEB3B",
    "#4CAF50",
    "#00BCD4",
    "#2196F3",
    "#9C27B0",
    "#607D8B",
    "#000000",
    "#FFFFFF",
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
            <Palette className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Color Picker</h1>
          </div>
          <p className="text-white/60 text-lg">
            Pick colors and convert between HEX, RGB, and HSL formats.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Color Preview & Picker */}
          <div className="space-y-6">
            {/* Large Color Preview */}
            <div
              className="w-full h-80 rounded-2xl border-4 border-white/10 shadow-2xl transition-all"
              style={{ backgroundColor: color }}
            />

            {/* Color Picker Input */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <label className="block text-sm font-medium text-white/80 mb-3">
                Pick a Color
              </label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full h-16 rounded-lg cursor-pointer"
              />
            </div>

            {/* Preset Colors */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <h3 className="text-sm font-medium text-white/80 mb-3">
                Preset Colors
              </h3>
              <div className="grid grid-cols-6 gap-3">
                {presetColors.map((presetColor) => (
                  <button
                    key={presetColor}
                    onClick={() => setColor(presetColor)}
                    className="w-full aspect-square rounded-lg border-2 border-white/10 hover:border-purple-500/50 transition-all hover:scale-110"
                    style={{ backgroundColor: presetColor }}
                    title={presetColor}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Color Formats */}
          <div className="space-y-6">
            {/* HEX */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-white/80">HEX</h3>
                <button
                  onClick={() => copyToClipboard(hex, "hex")}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs text-purple-400 hover:text-purple-300 bg-white/5 rounded-lg transition-colors"
                >
                  {copied === "hex" ? (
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
              </div>
              <input
                type="text"
                value={hex}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^#[0-9A-F]{6}$/i.test(value)) {
                    setColor(value);
                  }
                  setHex(value);
                }}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white font-mono text-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>

            {/* RGB */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-white/80">RGB</h3>
                <button
                  onClick={() =>
                    copyToClipboard(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, "rgb")
                  }
                  className="flex items-center gap-1 px-3 py-1.5 text-xs text-purple-400 hover:text-purple-300 bg-white/5 rounded-lg transition-colors"
                >
                  {copied === "rgb" ? (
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
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-white/60">Red</label>
                    <span className="text-sm font-mono">{rgb.r}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={rgb.r}
                    onChange={(e) => {
                      const r = Number(e.target.value);
                      const newHex = `#${r.toString(16).padStart(2, "0")}${rgb.g
                        .toString(16)
                        .padStart(2, "0")}${rgb.b
                        .toString(16)
                        .padStart(2, "0")}`;
                      setColor(newHex);
                    }}
                    className="w-full h-2 bg-gradient-to-r from-black to-red-500 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-white/60">Green</label>
                    <span className="text-sm font-mono">{rgb.g}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={rgb.g}
                    onChange={(e) => {
                      const g = Number(e.target.value);
                      const newHex = `#${rgb.r.toString(16).padStart(2, "0")}${g
                        .toString(16)
                        .padStart(2, "0")}${rgb.b
                        .toString(16)
                        .padStart(2, "0")}`;
                      setColor(newHex);
                    }}
                    className="w-full h-2 bg-gradient-to-r from-black to-green-500 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-white/60">Blue</label>
                    <span className="text-sm font-mono">{rgb.b}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={rgb.b}
                    onChange={(e) => {
                      const b = Number(e.target.value);
                      const newHex = `#${rgb.r
                        .toString(16)
                        .padStart(2, "0")}${rgb.g
                        .toString(16)
                        .padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
                      setColor(newHex);
                    }}
                    className="w-full h-2 bg-gradient-to-r from-black to-blue-500 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* HSL */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-white/80">HSL</h3>
                <button
                  onClick={() =>
                    copyToClipboard(
                      `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
                      "hsl"
                    )
                  }
                  className="flex items-center gap-1 px-3 py-1.5 text-xs text-purple-400 hover:text-purple-300 bg-white/5 rounded-lg transition-colors"
                >
                  {copied === "hsl" ? (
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
              </div>
              <div className="font-mono text-lg text-center py-2">
                hsl({hsl.h}, {hsl.s}%, {hsl.l}%)
              </div>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="mt-12 p-6 bg-white/5 border border-white/10 rounded-xl">
          <h3 className="text-lg font-semibold mb-3">Color Formats</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-white/60">
            <div>
              <h4 className="font-semibold text-white mb-2">HEX</h4>
              <p>
                Hexadecimal color codes used in CSS and HTML. Format: #RRGGBB
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-2">RGB</h4>
              <p>
                Red, Green, Blue values from 0-255. Commonly used in design
                tools.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-2">HSL</h4>
              <p>
                Hue, Saturation, Lightness. More intuitive for color
                adjustments.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
