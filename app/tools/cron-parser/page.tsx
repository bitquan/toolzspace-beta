"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Clock, Calendar } from "lucide-react";

export default function CronParserPage() {
  const [cronExpression, setCronExpression] = useState("0 9 * * 1-5");
  const [description, setDescription] = useState("");
  const [nextRuns, setNextRuns] = useState<Date[]>([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    parseCron(cronExpression);
  }, [cronExpression]);

  const parseCron = (expression: string) => {
    try {
      if (!expression.trim()) {
        setDescription("");
        setNextRuns([]);
        setError("");
        return;
      }

      const parts = expression.trim().split(/\s+/);

      if (parts.length < 5 || parts.length > 6) {
        setError("Invalid cron expression. Must have 5 or 6 fields.");
        setDescription("");
        setNextRuns([]);
        return;
      }

      const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;

      const desc = generateDescription(
        minute,
        hour,
        dayOfMonth,
        month,
        dayOfWeek
      );
      setDescription(desc);

      const runs = calculateNextRuns(
        minute,
        hour,
        dayOfMonth,
        month,
        dayOfWeek,
        10
      );
      setNextRuns(runs);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error parsing cron expression"
      );
      setDescription("");
      setNextRuns([]);
    }
  };

  const generateDescription = (
    min: string,
    hr: string,
    dom: string,
    mon: string,
    dow: string
  ): string => {
    const parts: string[] = [];

    // Minute
    if (min === "*") {
      parts.push("every minute");
    } else if (min.includes("/")) {
      const interval = min.split("/")[1];
      parts.push(`every ${interval} minutes`);
    } else if (min.includes(",")) {
      parts.push(`at minutes ${min}`);
    } else if (min.includes("-")) {
      parts.push(`at minutes ${min}`);
    } else {
      parts.push(`at minute ${min}`);
    }

    // Hour
    if (hr === "*") {
      // Already covered by minute
    } else if (hr.includes("/")) {
      const interval = hr.split("/")[1];
      parts.push(`every ${interval} hours`);
    } else if (hr.includes(",")) {
      parts.push(`past hours ${hr}`);
    } else if (hr.includes("-")) {
      parts.push(`between hours ${hr}`);
    } else {
      const hour12 = parseInt(hr) % 12 || 12;
      const ampm = parseInt(hr) < 12 ? "AM" : "PM";
      parts.push(`past ${hour12}:${min.padStart(2, "0")} ${ampm}`);
    }

    // Day of month
    if (dom !== "*" && dom !== "?") {
      if (dom.includes("/")) {
        const interval = dom.split("/")[1];
        parts.push(`every ${interval} days`);
      } else if (dom.includes(",")) {
        parts.push(`on days ${dom}`);
      } else if (dom.includes("-")) {
        parts.push(`on days ${dom}`);
      } else {
        parts.push(`on day ${dom}`);
      }
    }

    // Day of week
    if (dow !== "*" && dow !== "?") {
      const daysMap: Record<string, string> = {
        "0": "Sunday",
        "1": "Monday",
        "2": "Tuesday",
        "3": "Wednesday",
        "4": "Thursday",
        "5": "Friday",
        "6": "Saturday",
        "7": "Sunday",
      };

      if (dow.includes("-")) {
        const [start, end] = dow.split("-");
        parts.push(
          `on ${daysMap[start] || start} through ${daysMap[end] || end}`
        );
      } else if (dow.includes(",")) {
        const days = dow
          .split(",")
          .map((d) => daysMap[d] || d)
          .join(", ");
        parts.push(`on ${days}`);
      } else {
        parts.push(`on ${daysMap[dow] || dow}`);
      }
    } else if (dom === "*") {
      parts.push("every day");
    }

    // Month
    if (mon !== "*") {
      const monthsMap: Record<string, string> = {
        "1": "January",
        "2": "February",
        "3": "March",
        "4": "April",
        "5": "May",
        "6": "June",
        "7": "July",
        "8": "August",
        "9": "September",
        "10": "October",
        "11": "November",
        "12": "December",
      };

      if (mon.includes(",")) {
        const months = mon
          .split(",")
          .map((m) => monthsMap[m] || m)
          .join(", ");
        parts.push(`in ${months}`);
      } else if (mon.includes("-")) {
        const [start, end] = mon.split("-");
        parts.push(
          `from ${monthsMap[start] || start} to ${monthsMap[end] || end}`
        );
      } else {
        parts.push(`in ${monthsMap[mon] || mon}`);
      }
    }

    return parts.join(" ");
  };

  const calculateNextRuns = (
    min: string,
    hr: string,
    dom: string,
    mon: string,
    dow: string,
    count: number
  ): Date[] => {
    const runs: Date[] = [];
    let current = new Date();
    current.setSeconds(0);
    current.setMilliseconds(0);

    const matchesValue = (
      value: string,
      current: number,
      max: number
    ): boolean => {
      if (value === "*" || value === "?") return true;
      if (value.includes("/")) {
        const [start, interval] = value.split("/");
        const startVal = start === "*" ? 0 : parseInt(start);
        const step = parseInt(interval);
        return (current - startVal) % step === 0;
      }
      if (value.includes("-")) {
        const [start, end] = value.split("-").map(Number);
        return current >= start && current <= end;
      }
      if (value.includes(",")) {
        return value.split(",").map(Number).includes(current);
      }
      return current === parseInt(value);
    };

    let attempts = 0;
    const maxAttempts = 10000;

    while (runs.length < count && attempts < maxAttempts) {
      current = new Date(current.getTime() + 60000); // Add 1 minute
      attempts++;

      const matches =
        matchesValue(min, current.getMinutes(), 59) &&
        matchesValue(hr, current.getHours(), 23) &&
        matchesValue(dom, current.getDate(), 31) &&
        matchesValue(mon, current.getMonth() + 1, 12) &&
        matchesValue(dow, current.getDay(), 6);

      if (matches) {
        runs.push(new Date(current));
      }
    }

    return runs;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(cronExpression);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const presets = [
    { name: "Every minute", cron: "* * * * *" },
    { name: "Every hour", cron: "0 * * * *" },
    { name: "Every day at midnight", cron: "0 0 * * *" },
    { name: "Every day at noon", cron: "0 12 * * *" },
    { name: "Every Monday at 9 AM", cron: "0 9 * * 1" },
    { name: "Weekdays at 9 AM", cron: "0 9 * * 1-5" },
    { name: "Every 15 minutes", cron: "*/15 * * * *" },
    { name: "Every 6 hours", cron: "0 */6 * * *" },
    { name: "First day of month", cron: "0 0 1 * *" },
    { name: "Last day of month", cron: "0 0 L * *" },
  ];

  const loadPreset = (cron: string) => {
    setCronExpression(cron);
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
            <Clock className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Cron Expression Parser</h1>
          </div>
          <p className="text-white/60 text-lg">
            Parse and understand cron expressions with human-readable
            descriptions.
          </p>
        </div>

        {/* Parser */}
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Cron Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white/80">
                Cron Expression
              </label>
              <button
                onClick={copyToClipboard}
                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-xs flex items-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-green-400" />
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
              value={cronExpression}
              onChange={(e) => setCronExpression(e.target.value)}
              placeholder="* * * * *"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 font-mono text-lg"
            />
            <div className="text-xs text-white/60 font-mono">
              Format: minute hour day-of-month month day-of-week
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>

          {/* Description */}
          {description && !error && (
            <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <Calendar className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm font-medium text-white/60 mb-2">
                    Human-Readable Description
                  </h3>
                  <p className="text-xl text-white capitalize">{description}</p>
                </div>
              </div>
            </div>
          )}

          {/* Next Runs */}
          {nextRuns.length > 0 && !error && (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold">
                Next {nextRuns.length} Scheduled Runs
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {nextRuns.map((run, index) => (
                  <div
                    key={index}
                    className="p-3 bg-white/5 border border-white/10 rounded-lg flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 text-sm font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <div className="text-sm text-white/90 font-mono">
                          {run.toLocaleString()}
                        </div>
                        <div className="text-xs text-white/60">
                          {run.toLocaleDateString("en-US", { weekday: "long" })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Presets */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold">Common Presets</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {presets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => loadPreset(preset.cron)}
                  className="p-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
                >
                  <div className="text-sm text-white/90 mb-1">
                    {preset.name}
                  </div>
                  <code className="text-xs text-purple-300 font-mono">
                    {preset.cron}
                  </code>
                </button>
              ))}
            </div>
          </div>

          {/* Cron Syntax Reference */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              Cron Syntax Reference
            </h3>

            <div className="space-y-4">
              <div>
                <strong className="text-white/80">Field Order:</strong>
                <div className="mt-2 p-3 bg-white/5 border border-white/10 rounded-lg font-mono text-xs">
                  ┌───────────── minute (0 - 59)
                  <br />
                  │ ┌───────────── hour (0 - 23)
                  <br />
                  │ │ ┌───────────── day of month (1 - 31)
                  <br />
                  │ │ │ ┌───────────── month (1 - 12)
                  <br />
                  │ │ │ │ ┌───────────── day of week (0 - 6) (Sunday=0)
                  <br />
                  │ │ │ │ │<br />* * * * *
                </div>
              </div>

              <div>
                <strong className="text-white/80">Special Characters:</strong>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>
                    <code className="text-purple-300">*</code> - any value
                  </li>
                  <li>
                    <code className="text-purple-300">,</code> - value list
                    separator (e.g., 1,3,5)
                  </li>
                  <li>
                    <code className="text-purple-300">-</code> - range of values
                    (e.g., 1-5)
                  </li>
                  <li>
                    <code className="text-purple-300">/</code> - step values
                    (e.g., */15 = every 15 units)
                  </li>
                  <li>
                    <code className="text-purple-300">?</code> - no specific
                    value (day fields only)
                  </li>
                </ul>
              </div>

              <div>
                <strong className="text-white/80">Examples:</strong>
                <ul className="mt-2 space-y-1 font-mono text-xs">
                  <li>
                    <code className="text-purple-300">0 0 * * *</code> - Daily
                    at midnight
                  </li>
                  <li>
                    <code className="text-purple-300">*/30 * * * *</code> -
                    Every 30 minutes
                  </li>
                  <li>
                    <code className="text-purple-300">0 */4 * * *</code> - Every
                    4 hours
                  </li>
                  <li>
                    <code className="text-purple-300">0 9-17 * * 1-5</code> -
                    Hourly on weekdays during business hours
                  </li>
                  <li>
                    <code className="text-purple-300">0 0 1,15 * *</code> - 1st
                    and 15th of each month
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
