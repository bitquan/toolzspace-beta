"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { supabase } from "@/lib/supabase/client";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowLeft,
  BarChart3,
  Smartphone,
  Monitor,
  Tablet,
  Globe,
  Calendar,
  TrendingUp,
  Eye,
  Download,
} from "lucide-react";

type QRCode = {
  id: string;
  name: string;
  content: string;
  destination_url: string | null;
  scan_count: number;
  created_at: string;
};

type QRScan = {
  id: string;
  scanned_at: string;
  device_type: string | null;
  browser: string | null;
  country: string | null;
  city: string | null;
};

type DeviceStats = {
  mobile: number;
  desktop: number;
  tablet: number;
};

type BrowserStats = Record<string, number>;

type TimelineData = {
  date: string;
  scans: number;
};

type TimelineView = "hourly" | "daily" | "weekly" | "monthly";

type HeatmapData = {
  hour: number;
  day: string;
  value: number;
};

type PeakTime = {
  hour: number;
  count: number;
  label: string;
};

type LocationData = {
  country: string;
  count: number;
  percentage: number;
};

export default function QRAnalyticsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [qrCode, setQrCode] = useState<QRCode | null>(null);
  const [scans, setScans] = useState<QRScan[]>([]);
  const [deviceStats, setDeviceStats] = useState<DeviceStats>({
    mobile: 0,
    desktop: 0,
    tablet: 0,
  });
  const [browserStats, setBrowserStats] = useState<BrowserStats>({});
  const [timelineData, setTimelineData] = useState<TimelineData[]>([]);
  const [timelineView, setTimelineView] = useState<TimelineView>("daily");
  const [chartType, setChartType] = useState<"line" | "bar">("line");
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [peakHours, setPeakHours] = useState<PeakTime[]>([]);
  const [peakDays, setPeakDays] = useState<{ day: string; count: number }[]>(
    []
  );
  const [locationData, setLocationData] = useState<LocationData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [qrId, setQrId] = useState<string>("");

  useEffect(() => {
    params.then((resolvedParams) => {
      setQrId(resolvedParams.id);
      loadAnalytics(resolvedParams.id);
    });
  }, [params]);

  const loadAnalytics = async (id: string) => {
    try {
      // Load QR code details
      const { data: qrData, error: qrError } = await supabase
        .from("qr_codes")
        .select("*")
        .eq("id", id)
        .single();

      if (qrError) throw qrError;
      setQrCode(qrData);

      // Load scan history
      const { data: scansData, error: scansError } = await supabase
        .from("qr_scans")
        .select("*")
        .eq("qr_code_id", id)
        .order("scanned_at", { ascending: false })
        .limit(50);

      if (scansError) throw scansError;
      setScans(scansData || []);

      // Calculate device stats
      const devices: DeviceStats = { mobile: 0, desktop: 0, tablet: 0 };
      const browsers: BrowserStats = {};

      (scansData || []).forEach((scan) => {
        // Device stats
        const deviceType = scan.device_type?.toLowerCase() || "desktop";
        if (deviceType === "mobile") devices.mobile++;
        else if (deviceType === "tablet") devices.tablet++;
        else devices.desktop++;

        // Browser stats
        const browser = scan.browser || "Unknown";
        browsers[browser] = (browsers[browser] || 0) + 1;
      });

      setDeviceStats(devices);
      setBrowserStats(browsers);

      // Process timeline data
      processTimelineData(scansData || [], timelineView);
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const processTimelineData = (scanData: QRScan[], view: TimelineView) => {
    if (!scanData.length) {
      setTimelineData([]);
      return;
    }

    const dataMap = new Map<string, number>();
    const now = new Date();

    scanData.forEach((scan) => {
      const scanDate = new Date(scan.scanned_at);
      let key: string;

      switch (view) {
        case "hourly":
          // Last 24 hours
          key = scanDate.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            hour12: true,
          });
          break;
        case "daily":
          // Last 30 days
          key = scanDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          break;
        case "weekly":
          // Last 12 weeks
          const weekStart = new Date(scanDate);
          weekStart.setDate(scanDate.getDate() - scanDate.getDay());
          key = `Week of ${weekStart.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}`;
          break;
        case "monthly":
          // Last 12 months
          key = scanDate.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
          });
          break;
      }

      dataMap.set(key, (dataMap.get(key) || 0) + 1);
    });

    // Convert to array and sort
    const timeline = Array.from(dataMap.entries())
      .map(([date, scans]) => ({ date, scans }))
      .reverse()
      .slice(0, view === "hourly" ? 24 : view === "daily" ? 30 : 12);

    setTimelineData(timeline);
  };

  useEffect(() => {
    if (scans.length) {
      processTimelineData(scans, timelineView);
      processPeakData(scans);
      processLocationData(scans);
    }
  }, [timelineView, scans]);

  const processPeakData = (scanData: QRScan[]) => {
    if (!scanData.length) {
      setHeatmapData([]);
      setPeakHours([]);
      setPeakDays([]);
      return;
    }

    // Process hour-by-day heatmap
    const heatmap: Record<string, Record<number, number>> = {};
    const hourCounts: Record<number, number> = {};
    const dayCounts: Record<string, number> = {};

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    scanData.forEach((scan) => {
      const date = new Date(scan.scanned_at);
      const hour = date.getHours();
      const dayName = days[date.getDay()];

      // Heatmap data
      if (!heatmap[dayName]) {
        heatmap[dayName] = {};
      }
      heatmap[dayName][hour] = (heatmap[dayName][hour] || 0) + 1;

      // Hour counts
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;

      // Day counts
      dayCounts[dayName] = (dayCounts[dayName] || 0) + 1;
    });

    // Convert heatmap to array format
    const heatmapArray: HeatmapData[] = [];
    days.forEach((day) => {
      for (let hour = 0; hour < 24; hour++) {
        heatmapArray.push({
          day,
          hour,
          value: heatmap[day]?.[hour] || 0,
        });
      }
    });
    setHeatmapData(heatmapArray);

    // Get top 5 peak hours
    const topHours = Object.entries(hourCounts)
      .map(([hour, count]) => ({
        hour: parseInt(hour),
        count,
        label: `${hour.padStart(2, "0")}:00`,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    setPeakHours(topHours);

    // Get day analysis
    const dayAnalysis = days.map((day) => ({
      day,
      count: dayCounts[day] || 0,
    }));
    setPeakDays(dayAnalysis);
  };

  const processLocationData = (scanData: QRScan[]) => {
    if (!scanData.length) {
      setLocationData([]);
      return;
    }

    // Count scans by country
    const countryCounts: Record<string, number> = {};
    let totalWithLocation = 0;

    scanData.forEach((scan) => {
      const country = scan.country || "Unknown";
      countryCounts[country] = (countryCounts[country] || 0) + 1;
      if (scan.country) totalWithLocation++;
    });

    // Convert to array with percentages
    const total = scanData.length;
    const locations = Object.entries(countryCounts)
      .map(([country, count]) => ({
        country,
        count,
        percentage: (count / total) * 100,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Top 10 countries

    setLocationData(locations);
  };

  const exportChart = () => {
    // Simple export as JSON
    const dataStr = JSON.stringify(timelineData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${qrCode?.name}-analytics-${timelineView}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-white/60">Loading analytics...</div>
        </div>
      </div>
    );
  }

  if (!qrCode) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">QR Code Not Found</h2>
            <Link
              href="/studios/qr"
              className="text-purple-400 hover:text-purple-300"
            >
              ← Back to QR Studio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalScans = qrCode.scan_count;
  const totalDevices =
    deviceStats.mobile + deviceStats.desktop + deviceStats.tablet;

  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Back Link */}
        <Link
          href="/studios/qr"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to QR Studio
        </Link>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">{qrCode.name}</h1>
          </div>
          <p className="text-white/60 text-lg">Analytics & Scan History</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-3xl font-bold">{totalScans}</p>
                <p className="text-sm text-white/60">Total Scans</p>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-3xl font-bold">{deviceStats.mobile}</p>
                <p className="text-sm text-white/60">Mobile Scans</p>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Monitor className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-3xl font-bold">{deviceStats.desktop}</p>
                <p className="text-sm text-white/60">Desktop Scans</p>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Tablet className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <p className="text-3xl font-bold">{deviceStats.tablet}</p>
                <p className="text-sm text-white/60">Tablet Scans</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scan Timeline Chart */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              Scan Timeline
            </h3>
            <div className="flex items-center gap-3">
              {/* Chart Type Toggle */}
              <div className="flex gap-2">
                <button
                  onClick={() => setChartType("line")}
                  className={`px-3 py-1 rounded-lg text-sm transition-all ${
                    chartType === "line"
                      ? "bg-purple-500 text-white"
                      : "bg-white/5 text-white/60 hover:text-white"
                  }`}
                >
                  Line
                </button>
                <button
                  onClick={() => setChartType("bar")}
                  className={`px-3 py-1 rounded-lg text-sm transition-all ${
                    chartType === "bar"
                      ? "bg-purple-500 text-white"
                      : "bg-white/5 text-white/60 hover:text-white"
                  }`}
                >
                  Bar
                </button>
              </div>

              {/* Time Period Selector */}
              <select
                value={timelineView}
                onChange={(e) =>
                  setTimelineView(e.target.value as TimelineView)
                }
                className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="hourly">Last 24 Hours</option>
                <option value="daily">Last 30 Days</option>
                <option value="weekly">Last 12 Weeks</option>
                <option value="monthly">Last 12 Months</option>
              </select>

              {/* Export Button */}
              <button
                onClick={exportChart}
                className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all flex items-center gap-2 text-sm"
                title="Export as JSON"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>

          {timelineData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "line" ? (
                  <LineChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                    <XAxis
                      dataKey="date"
                      stroke="#ffffff60"
                      tick={{ fill: "#ffffff60", fontSize: 12 }}
                    />
                    <YAxis
                      stroke="#ffffff60"
                      tick={{ fill: "#ffffff60", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #ffffff20",
                        borderRadius: "8px",
                        color: "#ffffff",
                      }}
                      labelStyle={{ color: "#ffffff80" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="scans"
                      stroke="#a855f7"
                      strokeWidth={2}
                      dot={{ fill: "#a855f7", r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                ) : (
                  <BarChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                    <XAxis
                      dataKey="date"
                      stroke="#ffffff60"
                      tick={{ fill: "#ffffff60", fontSize: 12 }}
                    />
                    <YAxis
                      stroke="#ffffff60"
                      tick={{ fill: "#ffffff60", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #ffffff20",
                        borderRadius: "8px",
                        color: "#ffffff",
                      }}
                      labelStyle={{ color: "#ffffff80" }}
                    />
                    <Bar dataKey="scans" fill="#a855f7" radius={[8, 8, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center">
              <p className="text-white/40">
                No scan data available for this period
              </p>
            </div>
          )}
        </div>

        {/* Peak Scanning Hours/Days */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Peak Hours */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-400" />
              Peak Scanning Hours
            </h3>
            {peakHours.length > 0 ? (
              <div className="space-y-3">
                {peakHours.map((peak, index) => (
                  <div key={peak.hour}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">
                          {index === 0
                            ? "🥇"
                            : index === 1
                            ? "🥈"
                            : index === 2
                            ? "🥉"
                            : "📊"}
                        </span>
                        <span className="text-sm text-white/80 font-medium">
                          {peak.label} -{" "}
                          {(peak.hour + 1).toString().padStart(2, "0")}:00
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-purple-300">
                        {peak.count} scans
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                        style={{
                          width: `${(peak.count / peakHours[0].count) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-xs text-blue-300">
                    💡 <strong>Best time to promote:</strong> Focus campaigns
                    around your peak hours for maximum engagement
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-white/40 text-center py-4">No scan data yet</p>
            )}
          </div>

          {/* Day of Week Analysis */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              Day of Week Analysis
            </h3>
            {peakDays.length > 0 && peakDays.some((d) => d.count > 0) ? (
              <div className="space-y-3">
                {peakDays
                  .sort((a, b) => b.count - a.count)
                  .map((dayData) => {
                    const maxCount = Math.max(...peakDays.map((d) => d.count));
                    return (
                      <div key={dayData.day}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-white/80 font-medium w-16">
                            {dayData.day}
                          </span>
                          <span className="text-sm font-semibold text-purple-300">
                            {dayData.count} scans
                          </span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              dayData.count === maxCount
                                ? "bg-gradient-to-r from-green-500 to-emerald-500"
                                : "bg-gradient-to-r from-purple-500 to-purple-400"
                            }`}
                            style={{
                              width:
                                maxCount > 0
                                  ? `${(dayData.count / maxCount) * 100}%`
                                  : "0%",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <p className="text-xs text-green-300">
                    📈 <strong>Best day:</strong>{" "}
                    {peakDays.sort((a, b) => b.count - a.count)[0]?.day ||
                      "N/A"}{" "}
                    with{" "}
                    {peakDays.sort((a, b) => b.count - a.count)[0]?.count || 0}{" "}
                    scans
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-white/40 text-center py-4">No scan data yet</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Device Breakdown */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-purple-400" />
              Device Breakdown
            </h3>
            <div className="space-y-4">
              {totalDevices > 0 ? (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-white/80">Mobile</span>
                      <span className="text-sm font-semibold">
                        {Math.round((deviceStats.mobile / totalDevices) * 100)}%
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-400"
                        style={{
                          width: `${
                            (deviceStats.mobile / totalDevices) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-white/80">Desktop</span>
                      <span className="text-sm font-semibold">
                        {Math.round((deviceStats.desktop / totalDevices) * 100)}
                        %
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-green-400"
                        style={{
                          width: `${
                            (deviceStats.desktop / totalDevices) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-white/80">Tablet</span>
                      <span className="text-sm font-semibold">
                        {Math.round((deviceStats.tablet / totalDevices) * 100)}%
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-orange-400"
                        style={{
                          width: `${
                            (deviceStats.tablet / totalDevices) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-white/40 text-center py-4">
                  No scan data yet
                </p>
              )}
            </div>
          </div>

          {/* Browser Stats */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-purple-400" />
              Browser Distribution
            </h3>
            <div className="space-y-3">
              {Object.keys(browserStats).length > 0 ? (
                Object.entries(browserStats)
                  .sort(([, a], [, b]) => b - a)
                  .map(([browser, count]) => (
                    <div
                      key={browser}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm text-white/80">{browser}</span>
                      <span className="text-sm font-semibold text-purple-400">
                        {count} ({Math.round((count / totalScans) * 100)}%)
                      </span>
                    </div>
                  ))
              ) : (
                <p className="text-white/40 text-center py-4">
                  No scan data yet
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Geographic Distribution */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-400" />
            Geographic Distribution
          </h3>
          {locationData.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {locationData.map((location, index) => {
                  const maxCount = locationData[0]?.count || 1;
                  const getCountryFlag = (country: string) => {
                    const flags: Record<string, string> = {
                      "United States": "🇺🇸",
                      "United Kingdom": "🇬🇧",
                      Canada: "🇨🇦",
                      Australia: "🇦🇺",
                      Germany: "🇩🇪",
                      France: "🇫🇷",
                      Spain: "🇪🇸",
                      Italy: "🇮🇹",
                      Japan: "🇯🇵",
                      China: "🇨🇳",
                      India: "🇮🇳",
                      Brazil: "🇧🇷",
                      Mexico: "🇲🇽",
                      Netherlands: "🇳🇱",
                      Sweden: "🇸🇪",
                      Unknown: "🌍",
                    };
                    return flags[country] || "🌍";
                  };

                  return (
                    <div
                      key={location.country}
                      className="bg-white/5 border border-white/10 rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">
                            {getCountryFlag(location.country)}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-white/90">
                              {location.country}
                            </p>
                            <p className="text-xs text-white/60">
                              {location.count} scans
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-purple-400">
                            {location.percentage.toFixed(1)}%
                          </p>
                          {index === 0 && (
                            <span className="text-xs text-green-400">
                              Top Location
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            index === 0
                              ? "bg-gradient-to-r from-green-500 to-emerald-500"
                              : index === 1
                              ? "bg-gradient-to-r from-blue-500 to-cyan-500"
                              : index === 2
                              ? "bg-gradient-to-r from-purple-500 to-pink-500"
                              : "bg-gradient-to-r from-gray-500 to-gray-400"
                          }`}
                          style={{
                            width: `${(location.count / maxCount) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">🗺️</span>
                  <div>
                    <p className="text-sm font-medium text-white/90 mb-1">
                      Geographic Insights
                    </p>
                    <p className="text-xs text-white/70">
                      <strong>Top Region:</strong>{" "}
                      {locationData[0]?.country || "N/A"} with{" "}
                      {locationData[0]?.count || 0} scans (
                      {locationData[0]?.percentage.toFixed(1) || 0}%)
                      <br />
                      <strong>Coverage:</strong> Scans from{" "}
                      {locationData.length} different{" "}
                      {locationData.length === 1 ? "location" : "locations"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Globe className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <p className="text-white/40 mb-2">No location data available</p>
              <p className="text-xs text-white/30">
                Location data requires geographic tracking to be enabled
              </p>
            </div>
          )}
        </div>

        {/* Recent Scans */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-400" />
            Recent Scans (Last 50)
          </h3>
          {scans.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-sm font-medium text-white/60">
                      Date & Time
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-white/60">
                      Device
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-white/60">
                      Browser
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-white/60">
                      Location
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {scans.map((scan) => (
                    <tr
                      key={scan.id}
                      className="border-b border-white/5 hover:bg-white/5"
                    >
                      <td className="py-3 px-4 text-sm">
                        {new Date(scan.scanned_at).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span className="capitalize">
                          {scan.device_type || "Unknown"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {scan.browser || "Unknown"}
                      </td>
                      <td className="py-3 px-4 text-sm text-white/60">
                        {scan.city && scan.country
                          ? `${scan.city}, ${scan.country}`
                          : scan.country || "Unknown"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <TrendingUp className="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p className="text-white/40">No scans yet</p>
              <p className="text-sm text-white/30 mt-1">
                Share your QR code to start tracking scans
              </p>
            </div>
          )}
        </div>

        {/* QR Details */}
        <div className="mt-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">QR Code Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-white/60">Destination URL:</span>
              <span className="text-white/90 font-mono text-xs break-all max-w-md text-right">
                {qrCode.destination_url || qrCode.content}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Created:</span>
              <span className="text-white/90">
                {new Date(qrCode.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
