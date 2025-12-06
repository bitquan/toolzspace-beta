"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { supabase } from "@/lib/supabase/client";
import {
  ArrowLeft,
  Plus,
  QrCode,
  Download,
  Trash2,
  Edit,
  Eye,
  BarChart3,
  Copy,
  Check,
  Search,
  Filter,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

type QRCode = {
  id: string;
  name: string;
  content: string;
  size: number;
  foreground_color: string;
  background_color: string;
  logo_url: string | null;
  error_correction: "L" | "M" | "Q" | "H";
  scan_count: number;
  last_scanned_at: string | null;
  tags: string[];
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export default function QRStudioPage() {
  const [qrCodes, setQrCodes] = useState<QRCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState<boolean | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);

  // Stats
  const [totalScans, setTotalScans] = useState(0);
  const [activeQRs, setActiveQRs] = useState(0);

  useEffect(() => {
    loadQRCodes();
  }, []);

  useEffect(() => {
    // Calculate stats
    const scans = qrCodes.reduce((sum, qr) => sum + qr.scan_count, 0);
    const active = qrCodes.filter((qr) => qr.is_active).length;
    setTotalScans(scans);
    setActiveQRs(active);
  }, [qrCodes]);

  const loadQRCodes = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        // In dev mode with DEV_AUTH, use fake user
        if (
          process.env.NODE_ENV === "development" &&
          process.env.NEXT_PUBLIC_DEV_AUTH === "true"
        ) {
          console.log("🔓 DEV_AUTH: Using development user");
          // Just show empty state for dev testing
          setIsLoading(false);
          return;
        }
        // Redirect to sign in
        window.location.href = "/auth/signin";
        return;
      }

      const { data, error } = await supabase
        .from("qr_codes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Database error:", error);
        setDbError(error.message);
        setQrCodes([]);
      } else {
        setQrCodes(data || []);
        setDbError(null);
      }
    } catch (error) {
      console.error("Error loading QR codes:", error);
      setDbError(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteQRCode = async (id: string) => {
    if (!confirm("Are you sure you want to delete this QR code?")) return;

    try {
      const { error } = await supabase.from("qr_codes").delete().eq("id", id);

      if (error) throw error;
      setQrCodes(qrCodes.filter((qr) => qr.id !== id));
    } catch (error) {
      console.error("Error deleting QR code:", error);
      alert("Failed to delete QR code");
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("qr_codes")
        .update({ is_active: !currentStatus })
        .eq("id", id);

      if (error) throw error;

      setQrCodes(
        qrCodes.map((qr) =>
          qr.id === id ? { ...qr, is_active: !currentStatus } : qr
        )
      );
    } catch (error) {
      console.error("Error toggling QR code status:", error);
      alert("Failed to update QR code status");
    }
  };

  // Filter QR codes
  const filteredQRCodes = qrCodes.filter((qr) => {
    const matchesSearch =
      qr.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      qr.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterActive === null || qr.is_active === filterActive;
    return matchesSearch && matchesFilter;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-white/60">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Back Link */}
        <Link
          href="/studios"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to studios
        </Link>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <QrCode className="w-10 h-10 text-purple-400" />
                <h1 className="text-4xl font-bold">QR Studio</h1>
              </div>
              <p className="text-white/60 text-lg">
                Create, manage, and track professional QR codes with analytics
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2 font-medium"
            >
              <Plus className="w-5 h-5" />
              Create QR Code
            </button>
          </div>

          {/* Database Setup Warning */}
          {dbError && (
            <div className="mb-6 p-6 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="text-yellow-400 text-2xl">⚠️</div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-yellow-300 mb-2">
                    Database Setup Required
                  </h3>
                  <p className="text-white/80 mb-4">
                    The QR codes table doesn't exist yet. You need to run the
                    SQL schema in your Supabase dashboard.
                  </p>
                  <div className="space-y-2 text-sm text-white/70">
                    <p>
                      <strong>Steps:</strong>
                    </p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>
                        Go to{" "}
                        <a
                          href="https://app.supabase.com/project/rmijsnnsglhtxcngsgxe/editor"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-400 hover:text-purple-300 underline"
                        >
                          Supabase SQL Editor
                        </a>
                      </li>
                      <li>
                        Copy the SQL from{" "}
                        <code className="px-2 py-1 bg-white/10 rounded">
                          /lib/supabase/schema.sql
                        </code>
                      </li>
                      <li>Paste and run it in the SQL Editor</li>
                      <li>Refresh this page</li>
                    </ol>
                  </div>
                  <details className="mt-4">
                    <summary className="cursor-pointer text-purple-400 hover:text-purple-300">
                      Show SQL (click to expand)
                    </summary>
                    <pre className="mt-2 p-4 bg-black/30 rounded-lg text-xs overflow-x-auto">
                      {`-- Run this in Supabase SQL Editor
create table qr_codes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null,
  name text not null,
  content text not null,
  size integer default 300,
  foreground_color text default '#000000',
  background_color text default '#FFFFFF',
  logo_url text,
  error_correction text default 'M',
  scan_count integer default 0,
  last_scanned_at timestamp with time zone,
  tags text[] default array[]::text[],
  notes text,
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table qr_codes enable row level security;`}
                    </pre>
                  </details>
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          {!dbError && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <QrCode className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{qrCodes.length}</p>
                    <p className="text-sm text-white/60">Total QR Codes</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{totalScans}</p>
                    <p className="text-sm text-white/60">Total Scans</p>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Eye className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{activeQRs}</p>
                    <p className="text-sm text-white/60">Active Codes</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          {!dbError && (
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="w-5 h-5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search QR codes..."
                  className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterActive(null)}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    filterActive === null
                      ? "bg-purple-500 text-white"
                      : "bg-white/5 border border-white/10 text-white/60 hover:text-white"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilterActive(true)}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    filterActive === true
                      ? "bg-purple-500 text-white"
                      : "bg-white/5 border border-white/10 text-white/60 hover:text-white"
                  }`}
                >
                  Active
                </button>
                <button
                  onClick={() => setFilterActive(false)}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    filterActive === false
                      ? "bg-purple-500 text-white"
                      : "bg-white/5 border border-white/10 text-white/60 hover:text-white"
                  }`}
                >
                  Inactive
                </button>
              </div>
            </div>
          )}
        </div>

        {/* QR Codes Grid */}
        {!dbError && filteredQRCodes.length === 0 ? (
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-12 text-center">
            <QrCode className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">
              {searchQuery || filterActive !== null
                ? "No QR codes found"
                : "No QR codes yet"}
            </h3>
            <p className="text-white/60 mb-6">
              {searchQuery || filterActive !== null
                ? "Try adjusting your filters"
                : "Create your first QR code to get started"}
            </p>
            {!searchQuery && filterActive === null && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Create QR Code
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQRCodes.map((qr) => (
              <QRCodeCard
                key={qr.id}
                qr={qr}
                onDelete={deleteQRCode}
                onToggleActive={toggleActive}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateQRModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadQRCodes();
          }}
        />
      )}
    </div>
  );
}

// QR Code Card Component
function QRCodeCard({
  qr,
  onDelete,
  onToggleActive,
}: {
  qr: QRCode;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, currentStatus: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);

  const copyContent = () => {
    navigator.clipboard.writeText(qr.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQR = () => {
    const svg = document.querySelector(`#qr-${qr.id} svg`) as SVGElement;
    if (!svg) return;

    // Convert SVG to canvas for download
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const svgBlob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      canvas.width = qr.size;
      canvas.height = qr.size;
      ctx.drawImage(img, 0, 0);
      const pngUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `${qr.name.replace(/\s+/g, "-")}.png`;
      a.click();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all">
      {/* QR Code Preview */}
      <div className="bg-white p-4 rounded-lg mb-4" id={`qr-${qr.id}`}>
        <QRCodeSVG
          value={qr.content}
          size={qr.size}
          level={qr.error_correction}
          fgColor={qr.foreground_color}
          bgColor={qr.background_color}
          className="w-full h-auto"
        />
      </div>

      {/* Info */}
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-lg truncate">{qr.name}</h3>
            <span
              className={`px-2 py-1 text-xs rounded-full ${
                qr.is_active
                  ? "bg-green-500/20 text-green-300"
                  : "bg-gray-500/20 text-gray-300"
              }`}
            >
              {qr.is_active ? "Active" : "Inactive"}
            </span>
          </div>
          <p className="text-sm text-white/60 truncate">{qr.content}</p>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <BarChart3 className="w-4 h-4 text-purple-400" />
            <span className="text-white/60">{qr.scan_count} scans</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span className="text-white/60">
              {new Date(qr.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Link
            href={`/studios/qr/${qr.id}`}
            className="flex-1 px-3 py-2 bg-purple-500/10 border border-purple-500/20 rounded-lg hover:bg-purple-500/20 transition-all flex items-center justify-center gap-2 text-sm font-medium text-purple-300"
          >
            <BarChart3 className="w-4 h-4" />
            Analytics
          </Link>
        </div>
        <div className="flex gap-2 pt-2">
          <button
            onClick={copyContent}
            className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-sm"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
          <button
            onClick={downloadQR}
            className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
          <button
            onClick={() => onToggleActive(qr.id, qr.is_active)}
            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(qr.id)}
            className="px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-all"
          >
            <Trash2 className="w-4 h-4 text-red-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Create QR Modal Component
function CreateQRModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [enableTracking, setEnableTracking] = useState(true);
  const [size, setSize] = useState(300);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [errorCorrection, setErrorCorrection] = useState<"L" | "M" | "Q" | "H">(
    "M"
  );
  const [isCreating, setIsCreating] = useState(false);

  const createQRCode = async () => {
    if (!name.trim() || !content.trim()) {
      alert("Please fill in all required fields");
      return;
    }

    setIsCreating(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Insert QR code and get the ID back
      const { data: qrData, error } = await supabase
        .from("qr_codes")
        .insert({
          user_id: user.id,
          name: name.trim(),
          content: content.trim(), // Always use the actual URL in dev
          destination_url: enableTracking ? content.trim() : null,
          size,
          foreground_color: fgColor,
          background_color: bgColor,
          error_correction: errorCorrection,
        })
        .select()
        .single();

      if (error) throw error;

      // Note: Tracking only works in production with a public URL
      // In development, QR codes will contain the direct destination URL
      if (
        enableTracking &&
        qrData &&
        window.location.hostname !== "localhost"
      ) {
        const trackingUrl = `${window.location.origin}/api/qr/${qrData.id}`;
        const { error: updateError } = await supabase
          .from("qr_codes")
          .update({ content: trackingUrl })
          .eq("id", qrData.id);

        if (updateError) {
          console.error("Error updating tracking URL:", updateError);
        }
      }

      onSuccess();
    } catch (error) {
      console.error("Error creating QR code:", error);
      alert("Failed to create QR code");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#0a0e27] border border-white/10 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold">Create QR Code</h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Preview */}
          {content && (
            <div className="bg-white p-6 rounded-lg flex items-center justify-center">
              <QRCodeSVG
                value={content}
                size={200}
                level={errorCorrection}
                fgColor={fgColor}
                bgColor={bgColor}
              />
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My QR Code"
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Destination URL *
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="https://example.com"
              rows={3}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            />
            <p className="text-xs text-white/40 mt-1">
              The URL where users will be redirected after scanning
            </p>
          </div>

          {/* Tracking Toggle */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={enableTracking}
                onChange={(e) => setEnableTracking(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-white/20 bg-white/5 text-purple-500 focus:ring-2 focus:ring-purple-500/50"
              />
              <div className="flex-1">
                <div className="font-medium text-white/90">
                  Enable Scan Tracking
                </div>
                <div className="text-sm text-white/60 mt-1">
                  Track analytics like device type, browser, and scan count. QR
                  code will redirect through our tracking URL.
                </div>
              </div>
            </label>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Foreground Color
              </label>
              <input
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Background Color
              </label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Error Correction */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Error Correction
            </label>
            <select
              value={errorCorrection}
              onChange={(e) =>
                setErrorCorrection(e.target.value as "L" | "M" | "Q" | "H")
              }
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            >
              <option value="L">Low (7%)</option>
              <option value="M">Medium (15%)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30%)</option>
            </select>
          </div>
        </div>

        <div className="p-6 border-t border-white/10 flex gap-3">
          <button
            onClick={onClose}
            disabled={isCreating}
            className="flex-1 px-6 py-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={createQRCode}
            disabled={isCreating}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50"
          >
            {isCreating ? "Creating..." : "Create QR Code"}
          </button>
        </div>
      </div>
    </div>
  );
}
