"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Clock } from "lucide-react";

export default function TimestampConverterPage() {
  const [timestamp, setTimestamp] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Initialize with current timestamp
    const now = Date.now();
    setTimestamp(Math.floor(now / 1000).toString());
    convertTimestampToDate(Math.floor(now / 1000).toString());
  }, []);

  const convertTimestampToDate = (ts: string) => {
    try {
      if (!ts) {
        setDateTime("");
        return;
      }

      let milliseconds = parseInt(ts);

      // Auto-detect if timestamp is in seconds or milliseconds
      if (ts.length === 10) {
        milliseconds = milliseconds * 1000;
      }

      if (isNaN(milliseconds) || milliseconds < 0) {
        setDateTime("Invalid timestamp");
        return;
      }

      const date = new Date(milliseconds);
      if (isNaN(date.getTime())) {
        setDateTime("Invalid timestamp");
        return;
      }

      setDateTime(date.toISOString());
    } catch (error) {
      setDateTime("Invalid timestamp");
    }
  };

  const convertDateToTimestamp = (dateStr: string) => {
    try {
      if (!dateStr) {
        setTimestamp("");
        return;
      }

      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        setTimestamp("Invalid date");
        return;
      }

      setTimestamp(Math.floor(date.getTime() / 1000).toString());
    } catch (error) {
      setTimestamp("Invalid date");
    }
  };

  const handleTimestampChange = (value: string) => {
    setTimestamp(value);
    convertTimestampToDate(value);
  };

  const handleDateChange = (value: string) => {
    setDateTime(value);
    convertDateToTimestamp(value);
  };

  const setNow = () => {
    const now = Math.floor(Date.now() / 1000);
    setTimestamp(now.toString());
    convertTimestampToDate(now.toString());
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatDate = (date: Date, format: string): string => {
    const pad = (num: number) => num.toString().padStart(2, "0");

    const formats: Record<string, string> = {
      "ISO 8601": date.toISOString(),
      UTC: date.toUTCString(),
      Local: date.toString(),
      Date: date.toDateString(),
      Time: date.toTimeString(),
      Locale: date.toLocaleString(),
      "YYYY-MM-DD": `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
        date.getDate()
      )}`,
      "DD/MM/YYYY": `${pad(date.getDate())}/${pad(
        date.getMonth() + 1
      )}/${date.getFullYear()}`,
      "MM/DD/YYYY": `${pad(date.getMonth() + 1)}/${pad(
        date.getDate()
      )}/${date.getFullYear()}`,
    };

    return formats[format] || date.toISOString();
  };

  const getDateFromTimestamp = (): Date | null => {
    try {
      let ms = parseInt(timestamp);
      if (timestamp.length === 10) {
        ms = ms * 1000;
      }
      const date = new Date(ms);
      return isNaN(date.getTime()) ? null : date;
    } catch {
      return null;
    }
  };

  const date = getDateFromTimestamp();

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
            <h1 className="text-4xl font-bold">Timestamp Converter</h1>
          </div>
          <p className="text-white/60 text-lg">
            Convert between Unix timestamps and human-readable dates.
          </p>
        </div>

        {/* Converter */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Current Time */}
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-white/60 mb-1">Current Time</div>
                <div className="text-2xl font-bold font-mono">
                  {currentTime.toLocaleTimeString()}
                </div>
                <div className="text-sm text-white/60 mt-1">
                  {currentTime.toLocaleDateString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-white/60 mb-1">Unix Timestamp</div>
                <div className="text-xl font-bold font-mono">
                  {Math.floor(currentTime.getTime() / 1000)}
                </div>
              </div>
            </div>
          </div>

          {/* Timestamp Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white/80">
                Unix Timestamp (seconds or milliseconds)
              </label>
              <button
                onClick={setNow}
                className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
              >
                Use Current Time
              </button>
            </div>
            <input
              type="text"
              value={timestamp}
              onChange={(e) => handleTimestampChange(e.target.value)}
              placeholder="Enter Unix timestamp..."
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 font-mono text-lg"
            />
          </div>

          {/* Date/Time Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <label className="text-sm font-medium text-white/80">
              Date & Time (ISO 8601 format)
            </label>
            <input
              type="text"
              value={dateTime}
              onChange={(e) => handleDateChange(e.target.value)}
              placeholder="YYYY-MM-DDTHH:mm:ss.sssZ"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 font-mono text-lg"
            />
          </div>

          {/* Formatted Dates */}
          {date && (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold">Formatted Dates</h3>
              <div className="space-y-3">
                {[
                  "ISO 8601",
                  "UTC",
                  "Local",
                  "YYYY-MM-DD",
                  "DD/MM/YYYY",
                  "MM/DD/YYYY",
                ].map((format) => (
                  <div
                    key={format}
                    className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="text-xs text-white/60 mb-1">{format}</div>
                      <code className="text-sm text-white/90">
                        {formatDate(date, format)}
                      </code>
                    </div>
                    <button
                      onClick={() =>
                        copyToClipboard(formatDate(date, format), format)
                      }
                      className="p-2 rounded-lg hover:bg-white/10 transition-all"
                      title="Copy to clipboard"
                    >
                      {copied === format ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white/60" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Relative Time */}
          {date && (
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold">Time Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="text-xs text-white/60 mb-2">Milliseconds</div>
                  <div className="text-lg font-mono text-white/90">
                    {date.getTime()}
                  </div>
                </div>
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="text-xs text-white/60 mb-2">Seconds</div>
                  <div className="text-lg font-mono text-white/90">
                    {Math.floor(date.getTime() / 1000)}
                  </div>
                </div>
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="text-xs text-white/60 mb-2">Day of Week</div>
                  <div className="text-lg text-white/90">
                    {date.toLocaleDateString("en-US", { weekday: "long" })}
                  </div>
                </div>
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <div className="text-xs text-white/60 mb-2">Week of Year</div>
                  <div className="text-lg text-white/90">
                    {Math.ceil(
                      ((date.getTime() -
                        new Date(date.getFullYear(), 0, 1).getTime()) /
                        86400000 +
                        1) /
                        7
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              About Unix Timestamps
            </h3>
            <div className="space-y-3">
              <p>
                A Unix timestamp is the number of seconds (or milliseconds) that
                have elapsed since January 1, 1970 00:00:00 UTC (the Unix
                epoch). It&apos;s a simple way to represent time that&apos;s
                independent of time zones.
              </p>
              <p>
                <strong className="text-white/80">
                  Seconds vs Milliseconds:
                </strong>{" "}
                This tool automatically detects the format. 10-digit numbers are
                treated as seconds, 13-digit numbers as milliseconds.
              </p>
              <p>
                <strong className="text-white/80">Use cases:</strong> Database
                timestamps, API responses, log files, scheduling systems, and
                any application that needs to work with time across different
                time zones.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
