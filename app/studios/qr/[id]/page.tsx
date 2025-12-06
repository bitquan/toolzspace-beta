"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { supabase } from "@/lib/supabase/client";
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
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setIsLoading(false);
    }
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
