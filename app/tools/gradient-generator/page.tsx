"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Palette } from "lucide-react";

type GradientType = "linear" | "radial" | "conic";
type Direction =
  | "0deg"
  | "45deg"
  | "90deg"
  | "135deg"
  | "180deg"
  | "225deg"
  | "270deg"
  | "315deg";

interface ColorStop {
  color: string;
  position: number;
}

export default function GradientGeneratorPage() {
  const [type, setType] = useState<GradientType>("linear");
  const [direction, setDirection] = useState<Direction>("90deg");
  const [colorStops, setColorStops] = useState<ColorStop[]>([
    { color: "#8B63D2", position: 0 },
    { color: "#E91E63", position: 100 },
  ]);
  const [copied, setCopied] = useState<string | null>(null);

  const generateCSS = (): string => {
    const stops = colorStops
      .sort((a, b) => a.position - b.position)
      .map((stop) => `${stop.color} ${stop.position}%`)
      .join(", ");

    if (type === "linear") {
      return `linear-gradient(${direction}, ${stops})`;
    } else if (type === "radial") {
      return `radial-gradient(circle, ${stops})`;
    } else {
      return `conic-gradient(${stops})`;
    }
  };

  const addColorStop = () => {
    const newPosition =
      colorStops.length > 0
        ? Math.min(...colorStops.map((s) => s.position)) + 50
        : 50;
    setColorStops([
      ...colorStops,
      { color: "#ffffff", position: Math.min(newPosition, 100) },
    ]);
  };

  const removeColorStop = (index: number) => {
    if (colorStops.length > 2) {
      setColorStops(colorStops.filter((_, i) => i !== index));
    }
  };

  const updateColorStop = (
    index: number,
    field: "color" | "position",
    value: string | number
  ) => {
    const updated = [...colorStops];
    if (field === "color") {
      updated[index].color = value as string;
    } else {
      updated[index].position = Math.max(0, Math.min(100, value as number));
    }
    setColorStops(updated);
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const css = generateCSS();

  const presets = [
    {
      name: "Sunset",
      stops: [
        { color: "#FF512F", position: 0 },
        { color: "#DD2476", position: 100 },
      ],
    },
    {
      name: "Ocean",
      stops: [
        { color: "#2E3192", position: 0 },
        { color: "#1BFFFF", position: 100 },
      ],
    },
    {
      name: "Forest",
      stops: [
        { color: "#134E5E", position: 0 },
        { color: "#71B280", position: 100 },
      ],
    },
    {
      name: "Purple Dream",
      stops: [
        { color: "#8B63D2", position: 0 },
        { color: "#E91E63", position: 100 },
      ],
    },
    {
      name: "Fire",
      stops: [
        { color: "#f12711", position: 0 },
        { color: "#f5af19", position: 100 },
      ],
    },
    {
      name: "Ice",
      stops: [
        { color: "#00C9FF", position: 0 },
        { color: "#92FE9D", position: 100 },
      ],
    },
  ];

  const loadPreset = (preset: (typeof presets)[0]) => {
    setColorStops(preset.stops);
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
            <Palette className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Gradient Generator</h1>
          </div>
          <p className="text-white/60 text-lg">
            Create beautiful CSS gradients with a visual editor.
          </p>
        </div>

        {/* Generator */}
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Preview */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-white/10">
              <h3 className="text-sm font-semibold">Preview</h3>
            </div>
            <div className="w-full h-64" style={{ background: css }} />
          </div>

          {/* Controls */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-6">
            {/* Type & Direction */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Gradient Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as GradientType)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                >
                  <option value="linear">Linear</option>
                  <option value="radial">Radial</option>
                  <option value="conic">Conic</option>
                </select>
              </div>

              {type === "linear" && (
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Direction
                  </label>
                  <select
                    value={direction}
                    onChange={(e) => setDirection(e.target.value as Direction)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  >
                    <option value="0deg">Top to Bottom (0°)</option>
                    <option value="45deg">
                      Bottom Left to Top Right (45°)
                    </option>
                    <option value="90deg">Left to Right (90°)</option>
                    <option value="135deg">
                      Top Left to Bottom Right (135°)
                    </option>
                    <option value="180deg">Bottom to Top (180°)</option>
                    <option value="225deg">
                      Bottom Right to Top Left (225°)
                    </option>
                    <option value="270deg">Right to Left (270°)</option>
                    <option value="315deg">
                      Top Right to Bottom Left (315°)
                    </option>
                  </select>
                </div>
              )}
            </div>

            {/* Color Stops */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-white/80">
                  Color Stops
                </label>
                <button
                  onClick={addColorStop}
                  className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all text-xs"
                >
                  + Add Color
                </button>
              </div>

              <div className="space-y-3">
                {colorStops.map((stop, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg"
                  >
                    <input
                      type="color"
                      value={stop.color}
                      onChange={(e) =>
                        updateColorStop(index, "color", e.target.value)
                      }
                      className="w-12 h-12 rounded cursor-pointer border-2 border-white/10"
                    />
                    <div className="flex-1">
                      <input
                        type="text"
                        value={stop.color}
                        onChange={(e) =>
                          updateColorStop(index, "color", e.target.value)
                        }
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={stop.position}
                        onChange={(e) =>
                          updateColorStop(
                            index,
                            "position",
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-20 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm text-center focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                      <span className="text-white/60 text-sm">%</span>
                    </div>
                    {colorStops.length > 2 && (
                      <button
                        onClick={() => removeColorStop(index)}
                        className="p-2 bg-red-500/20 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-all text-red-400"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Presets */}
            <div>
              <label className="block text-sm font-medium text-white/80 mb-3">
                Presets
              </label>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => loadPreset(preset)}
                    className="aspect-square rounded-lg overflow-hidden border-2 border-white/10 hover:border-purple-500/50 transition-all"
                    style={{
                      background: `linear-gradient(135deg, ${preset.stops
                        .map((s) => `${s.color} ${s.position}%`)
                        .join(", ")})`,
                    }}
                    title={preset.name}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* CSS Output */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">CSS Code</h3>
              <button
                onClick={() => copyToClipboard(css, "css")}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2 text-sm"
              >
                {copied === "css" ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy CSS
                  </>
                )}
              </button>
            </div>

            <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
              <code className="text-sm text-white/90 font-mono break-all">
                background: {css};
              </code>
            </div>

            {/* Additional formats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-white/60 mb-2">
                  Tailwind CSS (via arbitrary values)
                </div>
                <div className="p-3 bg-white/5 border border-white/10 rounded-lg flex items-center justify-between gap-2">
                  <code className="text-xs text-white/90 font-mono truncate flex-1">
                    bg-[{css}]
                  </code>
                  <button
                    onClick={() => copyToClipboard(`bg-[${css}]`, "tailwind")}
                    className="p-1.5 rounded hover:bg-white/10 transition-all flex-shrink-0"
                  >
                    {copied === "tailwind" ? (
                      <Check className="w-3 h-3 text-green-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-white/60" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <div className="text-xs text-white/60 mb-2">
                  React inline style
                </div>
                <div className="p-3 bg-white/5 border border-white/10 rounded-lg flex items-center justify-between gap-2">
                  <code className="text-xs text-white/90 font-mono truncate flex-1">
                    background: &apos;{css}&apos;
                  </code>
                  <button
                    onClick={() =>
                      copyToClipboard(`background: '${css}'`, "react")
                    }
                    className="p-1.5 rounded hover:bg-white/10 transition-all flex-shrink-0"
                  >
                    {copied === "react" ? (
                      <Check className="w-3 h-3 text-green-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-white/60" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              About CSS Gradients
            </h3>
            <div className="space-y-2">
              <p>
                <strong className="text-white/80">Linear Gradients:</strong>{" "}
                Colors transition along a straight line. Direction can be
                specified in degrees or keywords (to top, to right, etc.).
              </p>
              <p>
                <strong className="text-white/80">Radial Gradients:</strong>{" "}
                Colors transition from a center point outward in a circular or
                elliptical shape.
              </p>
              <p>
                <strong className="text-white/80">Conic Gradients:</strong>{" "}
                Colors transition around a center point in a circular motion,
                like a pie chart.
              </p>
              <p>
                <strong className="text-white/80">Color Stops:</strong> Define
                where each color starts and ends. Position is specified as a
                percentage (0-100%) along the gradient line.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
