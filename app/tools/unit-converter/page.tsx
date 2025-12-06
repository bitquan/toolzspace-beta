"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, ArrowRight, Ruler } from "lucide-react";

type Category =
  | "length"
  | "weight"
  | "temperature"
  | "volume"
  | "area"
  | "time"
  | "speed"
  | "data";

interface Unit {
  name: string;
  symbol: string;
  toBase: (value: number) => number;
  fromBase: (value: number) => number;
}

const units: Record<Category, Record<string, Unit>> = {
  length: {
    meter: { name: "Meter", symbol: "m", toBase: (v) => v, fromBase: (v) => v },
    kilometer: {
      name: "Kilometer",
      symbol: "km",
      toBase: (v) => v * 1000,
      fromBase: (v) => v / 1000,
    },
    centimeter: {
      name: "Centimeter",
      symbol: "cm",
      toBase: (v) => v / 100,
      fromBase: (v) => v * 100,
    },
    millimeter: {
      name: "Millimeter",
      symbol: "mm",
      toBase: (v) => v / 1000,
      fromBase: (v) => v * 1000,
    },
    mile: {
      name: "Mile",
      symbol: "mi",
      toBase: (v) => v * 1609.34,
      fromBase: (v) => v / 1609.34,
    },
    yard: {
      name: "Yard",
      symbol: "yd",
      toBase: (v) => v * 0.9144,
      fromBase: (v) => v / 0.9144,
    },
    foot: {
      name: "Foot",
      symbol: "ft",
      toBase: (v) => v * 0.3048,
      fromBase: (v) => v / 0.3048,
    },
    inch: {
      name: "Inch",
      symbol: "in",
      toBase: (v) => v * 0.0254,
      fromBase: (v) => v / 0.0254,
    },
  },
  weight: {
    kilogram: {
      name: "Kilogram",
      symbol: "kg",
      toBase: (v) => v,
      fromBase: (v) => v,
    },
    gram: {
      name: "Gram",
      symbol: "g",
      toBase: (v) => v / 1000,
      fromBase: (v) => v * 1000,
    },
    milligram: {
      name: "Milligram",
      symbol: "mg",
      toBase: (v) => v / 1000000,
      fromBase: (v) => v * 1000000,
    },
    pound: {
      name: "Pound",
      symbol: "lb",
      toBase: (v) => v * 0.453592,
      fromBase: (v) => v / 0.453592,
    },
    ounce: {
      name: "Ounce",
      symbol: "oz",
      toBase: (v) => v * 0.0283495,
      fromBase: (v) => v / 0.0283495,
    },
    ton: {
      name: "Metric Ton",
      symbol: "t",
      toBase: (v) => v * 1000,
      fromBase: (v) => v / 1000,
    },
  },
  temperature: {
    celsius: {
      name: "Celsius",
      symbol: "°C",
      toBase: (v) => v,
      fromBase: (v) => v,
    },
    fahrenheit: {
      name: "Fahrenheit",
      symbol: "°F",
      toBase: (v) => ((v - 32) * 5) / 9,
      fromBase: (v) => (v * 9) / 5 + 32,
    },
    kelvin: {
      name: "Kelvin",
      symbol: "K",
      toBase: (v) => v - 273.15,
      fromBase: (v) => v + 273.15,
    },
  },
  volume: {
    liter: { name: "Liter", symbol: "L", toBase: (v) => v, fromBase: (v) => v },
    milliliter: {
      name: "Milliliter",
      symbol: "mL",
      toBase: (v) => v / 1000,
      fromBase: (v) => v * 1000,
    },
    gallon: {
      name: "Gallon (US)",
      symbol: "gal",
      toBase: (v) => v * 3.78541,
      fromBase: (v) => v / 3.78541,
    },
    quart: {
      name: "Quart (US)",
      symbol: "qt",
      toBase: (v) => v * 0.946353,
      fromBase: (v) => v / 0.946353,
    },
    pint: {
      name: "Pint (US)",
      symbol: "pt",
      toBase: (v) => v * 0.473176,
      fromBase: (v) => v / 0.473176,
    },
    cup: {
      name: "Cup (US)",
      symbol: "cup",
      toBase: (v) => v * 0.236588,
      fromBase: (v) => v / 0.236588,
    },
    fluidOunce: {
      name: "Fluid Ounce (US)",
      symbol: "fl oz",
      toBase: (v) => v * 0.0295735,
      fromBase: (v) => v / 0.0295735,
    },
  },
  area: {
    squareMeter: {
      name: "Square Meter",
      symbol: "m²",
      toBase: (v) => v,
      fromBase: (v) => v,
    },
    squareKilometer: {
      name: "Square Kilometer",
      symbol: "km²",
      toBase: (v) => v * 1000000,
      fromBase: (v) => v / 1000000,
    },
    squareFoot: {
      name: "Square Foot",
      symbol: "ft²",
      toBase: (v) => v * 0.092903,
      fromBase: (v) => v / 0.092903,
    },
    squareMile: {
      name: "Square Mile",
      symbol: "mi²",
      toBase: (v) => v * 2589988,
      fromBase: (v) => v / 2589988,
    },
    acre: {
      name: "Acre",
      symbol: "ac",
      toBase: (v) => v * 4046.86,
      fromBase: (v) => v / 4046.86,
    },
    hectare: {
      name: "Hectare",
      symbol: "ha",
      toBase: (v) => v * 10000,
      fromBase: (v) => v / 10000,
    },
  },
  time: {
    second: {
      name: "Second",
      symbol: "s",
      toBase: (v) => v,
      fromBase: (v) => v,
    },
    minute: {
      name: "Minute",
      symbol: "min",
      toBase: (v) => v * 60,
      fromBase: (v) => v / 60,
    },
    hour: {
      name: "Hour",
      symbol: "h",
      toBase: (v) => v * 3600,
      fromBase: (v) => v / 3600,
    },
    day: {
      name: "Day",
      symbol: "d",
      toBase: (v) => v * 86400,
      fromBase: (v) => v / 86400,
    },
    week: {
      name: "Week",
      symbol: "wk",
      toBase: (v) => v * 604800,
      fromBase: (v) => v / 604800,
    },
    month: {
      name: "Month",
      symbol: "mo",
      toBase: (v) => v * 2628000,
      fromBase: (v) => v / 2628000,
    },
    year: {
      name: "Year",
      symbol: "yr",
      toBase: (v) => v * 31536000,
      fromBase: (v) => v / 31536000,
    },
  },
  speed: {
    meterPerSecond: {
      name: "Meter/Second",
      symbol: "m/s",
      toBase: (v) => v,
      fromBase: (v) => v,
    },
    kilometerPerHour: {
      name: "Kilometer/Hour",
      symbol: "km/h",
      toBase: (v) => v / 3.6,
      fromBase: (v) => v * 3.6,
    },
    milePerHour: {
      name: "Mile/Hour",
      symbol: "mph",
      toBase: (v) => v * 0.44704,
      fromBase: (v) => v / 0.44704,
    },
    knot: {
      name: "Knot",
      symbol: "kn",
      toBase: (v) => v * 0.514444,
      fromBase: (v) => v / 0.514444,
    },
  },
  data: {
    byte: { name: "Byte", symbol: "B", toBase: (v) => v, fromBase: (v) => v },
    kilobyte: {
      name: "Kilobyte",
      symbol: "KB",
      toBase: (v) => v * 1024,
      fromBase: (v) => v / 1024,
    },
    megabyte: {
      name: "Megabyte",
      symbol: "MB",
      toBase: (v) => v * 1048576,
      fromBase: (v) => v / 1048576,
    },
    gigabyte: {
      name: "Gigabyte",
      symbol: "GB",
      toBase: (v) => v * 1073741824,
      fromBase: (v) => v / 1073741824,
    },
    terabyte: {
      name: "Terabyte",
      symbol: "TB",
      toBase: (v) => v * 1099511627776,
      fromBase: (v) => v / 1099511627776,
    },
  },
};

export default function UnitConverterPage() {
  const [category, setCategory] = useState<Category>("length");
  const [fromUnit, setFromUnit] = useState("meter");
  const [toUnit, setToUnit] = useState("kilometer");
  const [fromValue, setFromValue] = useState("1");
  const [toValue, setToValue] = useState("0.001");

  const convert = (value: string, from: string, to: string) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      setToValue("");
      return;
    }

    const baseValue = units[category][from].toBase(numValue);
    const result = units[category][to].fromBase(baseValue);
    setToValue(result.toFixed(8).replace(/\.?0+$/, ""));
  };

  const handleFromChange = (value: string) => {
    setFromValue(value);
    convert(value, fromUnit, toUnit);
  };

  const handleCategoryChange = (newCategory: Category) => {
    setCategory(newCategory);
    const unitKeys = Object.keys(units[newCategory]);
    setFromUnit(unitKeys[0]);
    setToUnit(unitKeys[1] || unitKeys[0]);
    setFromValue("1");
    convert("1", unitKeys[0], unitKeys[1] || unitKeys[0]);
  };

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setFromValue(toValue);
    setToValue(fromValue);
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
            <Ruler className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Unit Converter</h1>
          </div>
          <p className="text-white/60 text-lg">
            Convert between different units of measurement instantly.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {(Object.keys(units) as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-2 rounded-lg font-medium transition-all capitalize ${
                category === cat
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  : "bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Converter */}
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-start">
            {/* From */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <label className="block text-sm font-medium text-white/80">
                From
              </label>
              <select
                value={fromUnit}
                onChange={(e) => {
                  setFromUnit(e.target.value);
                  convert(fromValue, e.target.value, toUnit);
                }}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                {Object.entries(units[category]).map(([key, unit]) => (
                  <option key={key} value={key}>
                    {unit.name} ({unit.symbol})
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={fromValue}
                onChange={(e) => handleFromChange(e.target.value)}
                placeholder="Enter value"
                className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-lg text-white text-2xl font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </div>

            {/* Swap Button */}
            <button
              onClick={swapUnits}
              className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all self-center"
              title="Swap units"
            >
              <ArrowRight className="w-6 h-6" />
            </button>

            {/* To */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <label className="block text-sm font-medium text-white/80">
                To
              </label>
              <select
                value={toUnit}
                onChange={(e) => {
                  setToUnit(e.target.value);
                  convert(fromValue, fromUnit, e.target.value);
                }}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                {Object.entries(units[category]).map(([key, unit]) => (
                  <option key={key} value={key}>
                    {unit.name} ({unit.symbol})
                  </option>
                ))}
              </select>
              <div className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-lg text-white text-2xl font-semibold">
                {toValue || "0"}
              </div>
            </div>
          </div>

          {/* Common Conversions */}
          <div className="mt-12 p-6 bg-white/5 border border-white/10 rounded-xl">
            <h3 className="text-lg font-semibold mb-4">Common Conversions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              {category === "length" && (
                <>
                  <div className="text-white/60">
                    1 kilometer = 0.621371 miles
                  </div>
                  <div className="text-white/60">1 meter = 3.28084 feet</div>
                  <div className="text-white/60">1 inch = 2.54 centimeters</div>
                  <div className="text-white/60">
                    1 mile = 1.60934 kilometers
                  </div>
                </>
              )}
              {category === "weight" && (
                <>
                  <div className="text-white/60">
                    1 kilogram = 2.20462 pounds
                  </div>
                  <div className="text-white/60">1 pound = 16 ounces</div>
                  <div className="text-white/60">1 ton = 1000 kilograms</div>
                  <div className="text-white/60">1 ounce = 28.3495 grams</div>
                </>
              )}
              {category === "temperature" && (
                <>
                  <div className="text-white/60">0°C = 32°F = 273.15K</div>
                  <div className="text-white/60">100°C = 212°F = 373.15K</div>
                  <div className="text-white/60">-40°C = -40°F = 233.15K</div>
                  <div className="text-white/60">37°C = 98.6°F (body temp)</div>
                </>
              )}
              {category === "volume" && (
                <>
                  <div className="text-white/60">1 gallon = 3.78541 liters</div>
                  <div className="text-white/60">
                    1 liter = 1000 milliliters
                  </div>
                  <div className="text-white/60">
                    1 cup = 236.588 milliliters
                  </div>
                  <div className="text-white/60">
                    1 fluid ounce = 29.5735 mL
                  </div>
                </>
              )}
              {category === "data" && (
                <>
                  <div className="text-white/60">1 KB = 1024 bytes</div>
                  <div className="text-white/60">1 MB = 1024 KB</div>
                  <div className="text-white/60">1 GB = 1024 MB</div>
                  <div className="text-white/60">1 TB = 1024 GB</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
