"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { CustomQRCode } from "@/components/ui/custom-qr-code";
import { FramedQRCode } from "@/components/ui/framed-qr-code";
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
  destination_url: string | null;
  size: number;
  foreground_color: string;
  background_color: string;
  logo_url: string | null;
  dot_style?: "square" | "rounded" | "dots" | "rounded-dots";
  corner_style?: "square" | "rounded" | "extra-rounded";
  gradient_type?: "none" | "linear" | "radial";
  gradient_color1?: string;
  gradient_color2?: string;
  gradient_rotation?: number;
  frame_style?: "none" | "square" | "rounded" | "dots" | "inspire";
  frame_color?: string;
  frame_text?: string;
  frame_text_color?: string;
  error_correction: "L" | "M" | "Q" | "H";
  scan_count: number;
  last_scanned_at: string | null;
  tags: string[];
  notes: string | null;
  is_active: boolean;
  expires_at: string | null;
  expired_redirect_url: string | null;
  ab_testing_enabled?: boolean;
  ab_variants?: ABVariant[];
  password_protected?: boolean;
  password_hash?: string;
  password_hint?: string;
  unlock_limit?: number;
  unlock_attempts?: number;
  scan_limit?: number;
  scan_limit_reset_schedule?: "daily" | "weekly" | "monthly" | null;
  last_reset_at?: string | null;
  folder_id?: string | null;
  created_at: string;
  updated_at: string;
};

type Folder = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  parent_folder_id: string | null;
  color: string;
  icon: string | null;
  qr_count: number;
  created_at: string;
  updated_at: string;
};

type Tag = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  description: string | null;
  usage_count: number;
  created_at: string;
  updated_at: string;
};

type ABVariant = {
  id: string;
  name: string;
  url: string;
  traffic_percentage: number;
  scan_count: number;
  conversion_count: number;
};

export default function QRStudioPage() {
  const [qrCodes, setQrCodes] = useState<QRCode[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedQRs, setSelectedQRs] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [editingQR, setEditingQR] = useState<QRCode | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState<boolean | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);

  // Stats
  const [totalScans, setTotalScans] = useState(0);
  const [activeQRs, setActiveQRs] = useState(0);

  useEffect(() => {
    loadQRCodes();
    loadFolders();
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
      // Dev mode bypass
      if (process.env.NEXT_PUBLIC_DEV_MODE === "true") {
        console.log("🔓 DEV_MODE: Bypassing auth for development");
        setIsLoading(false);
        setQrCodes([]);
        return;
      }

      // First check for an active session
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        // No session, redirect to sign in
        const currentPath = window.location.pathname;
        window.location.href = `/auth/signin?next=${encodeURIComponent(
          currentPath
        )}`;
        return;
      }

      const { data, error } = await supabase
        .from("qr_codes")
        .select("*")
        .eq("user_id", session.user.id)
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

  const loadFolders = async () => {
    try {
      const { data, error } = await supabase
        .from("qr_folders")
        .select("*")
        .order("name");

      if (error) throw error;
      setFolders(data || []);
    } catch (error) {
      console.error("Error loading folders:", error);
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

  // Bulk Operations
  const toggleSelectQR = (id: string) => {
    setSelectedQRs((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const selectAllQRs = () => {
    if (selectedQRs.size === filteredQRCodes.length) {
      setSelectedQRs(new Set());
    } else {
      setSelectedQRs(new Set(filteredQRCodes.map((qr) => qr.id)));
    }
  };

  const bulkDelete = async () => {
    if (selectedQRs.size === 0) return;
    if (!confirm(`Delete ${selectedQRs.size} QR code(s)?`)) return;

    const { error } = await supabase
      .from("qr_codes")
      .delete()
      .in("id", Array.from(selectedQRs));

    if (error) {
      alert("Error deleting QR codes: " + error.message);
      return;
    }

    setSelectedQRs(new Set());
    await loadQRCodes();
  };

  const bulkToggleActive = async (isActive: boolean) => {
    if (selectedQRs.size === 0) return;

    const { error } = await supabase
      .from("qr_codes")
      .update({ is_active: isActive })
      .in("id", Array.from(selectedQRs));

    if (error) {
      alert("Error updating QR codes: " + error.message);
      return;
    }

    setSelectedQRs(new Set());
    await loadQRCodes();
  };

  const duplicateQRCode = async (qr: QRCode) => {
    try {
      // Create a copy with new name and reset stats
      const duplicate = {
        name: `${qr.name} (Copy)`,
        content: qr.content,
        destination_url: qr.destination_url,
        size: qr.size,
        foreground_color: qr.foreground_color,
        background_color: qr.background_color,
        logo_url: qr.logo_url,
        dot_style: qr.dot_style,
        corner_style: qr.corner_style,
        gradient_type: qr.gradient_type,
        gradient_color1: qr.gradient_color1,
        gradient_color2: qr.gradient_color2,
        gradient_rotation: qr.gradient_rotation,
        frame_style: qr.frame_style,
        frame_color: qr.frame_color,
        frame_text: qr.frame_text,
        frame_text_color: qr.frame_text_color,
        error_correction: qr.error_correction,
        tags: qr.tags,
        notes: qr.notes,
        is_active: qr.is_active,
        expires_at: qr.expires_at,
        expired_redirect_url: qr.expired_redirect_url,
        ab_testing_enabled: qr.ab_testing_enabled,
        ab_variants: qr.ab_variants,
        password_protected: qr.password_protected,
        password_hash: qr.password_hash,
        password_hint: qr.password_hint,
        unlock_limit: qr.unlock_limit,
        scan_limit: qr.scan_limit,
        scan_limit_reset_schedule: qr.scan_limit_reset_schedule,
        folder_id: qr.folder_id,
        // Reset stats
        scan_count: 0,
        unlock_attempts: 0,
        last_scanned_at: null,
        last_reset_at: null,
      };

      const { error } = await supabase.from("qr_codes").insert([duplicate]);

      if (error) throw error;

      await loadQRCodes();
      alert("QR code duplicated successfully!");
    } catch (error) {
      console.error("Error duplicating QR code:", error);
      alert("Failed to duplicate QR code");
    }
  };

  // Filter QR codes
  const filteredQRCodes = qrCodes.filter((qr) => {
    const matchesSearch =
      qr.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      qr.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterActive === null || qr.is_active === filterActive;
    const matchesFolder =
      selectedFolder === null || qr.folder_id === selectedFolder;
    return matchesSearch && matchesFilter && matchesFolder;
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
            <>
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
                  {filteredQRCodes.length > 0 && (
                    <button
                      onClick={selectAllQRs}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-all"
                    >
                      {selectedQRs.size === filteredQRCodes.length
                        ? "Deselect All"
                        : "Select All"}
                    </button>
                  )}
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

              {/* Bulk Actions Bar */}
              {selectedQRs.size > 0 && (
                <div className="mb-6 p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-white font-medium">
                      {selectedQRs.size} selected
                    </span>
                    <button
                      onClick={() => setSelectedQRs(new Set())}
                      className="text-white/60 hover:text-white transition-colors text-sm"
                    >
                      Clear selection
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => bulkToggleActive(true)}
                      className="px-4 py-2 bg-green-500/20 border border-green-500/30 text-green-400 rounded-lg hover:bg-green-500/30 transition-all text-sm"
                    >
                      Activate
                    </button>
                    <button
                      onClick={() => bulkToggleActive(false)}
                      className="px-4 py-2 bg-orange-500/20 border border-orange-500/30 text-orange-400 rounded-lg hover:bg-orange-500/30 transition-all text-sm"
                    >
                      Deactivate
                    </button>
                    <button
                      onClick={bulkDelete}
                      className="px-4 py-2 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-all text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </>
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
                onEdit={(qr) => {
                  setEditingQR(qr);
                  setShowEditModal(true);
                }}
                isSelected={selectedQRs.has(qr.id)}
                onToggleSelect={toggleSelectQR}
                onDuplicate={duplicateQRCode}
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
            loadFolders();
          }}
          folders={folders}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && editingQR && (
        <EditQRModal
          qr={editingQR}
          onClose={() => {
            setShowEditModal(false);
            setEditingQR(null);
          }}
          onSuccess={() => {
            setShowEditModal(false);
            setEditingQR(null);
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
  onEdit,
  isSelected,
  onToggleSelect,
  onDuplicate,
}: {
  qr: QRCode;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, currentStatus: boolean) => void;
  onEdit: (qr: QRCode) => void;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onDuplicate: (qr: QRCode) => void;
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
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all relative">
      {/* Selection Checkbox */}
      <div className="absolute top-4 left-4 z-10">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(qr.id)}
          className="w-5 h-5 rounded border-white/20 bg-white/10 text-purple-500 focus:ring-2 focus:ring-purple-500/50 cursor-pointer"
        />
      </div>

      {/* QR Code Preview */}
      <div className="bg-white p-4 rounded-lg mb-4" id={`qr-${qr.id}`}>
        <FramedQRCode
          value={qr.content}
          size={qr.size}
          level={qr.error_correction}
          fgColor={qr.foreground_color}
          bgColor={qr.background_color}
          dotStyle={qr.dot_style || "square"}
          cornerStyle={qr.corner_style || "square"}
          gradientType={qr.gradient_type || "none"}
          gradientColor1={qr.gradient_color1 || "#6366f1"}
          gradientColor2={qr.gradient_color2 || "#ec4899"}
          gradientRotation={qr.gradient_rotation || 45}
          logoUrl={qr.logo_url}
          frameStyle={qr.frame_style || "none"}
          frameColor={qr.frame_color || "#000000"}
          frameText={qr.frame_text || ""}
          frameTextColor={qr.frame_text_color || "#000000"}
        />
      </div>

      {/* Info */}
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-lg truncate">{qr.name}</h3>
            <div className="flex items-center gap-2">
              {qr.destination_url && (
                <span
                  className="px-2 py-1 text-xs rounded-full bg-blue-500/20 text-blue-300"
                  title="Dynamic QR - URL can be changed"
                >
                  Dynamic
                </span>
              )}
              {qr.ab_testing_enabled && (
                <span
                  className="px-2 py-1 text-xs rounded-full bg-purple-500/20 text-purple-300"
                  title={`A/B Testing: ${qr.ab_variants?.length || 0} variants`}
                >
                  A/B Test
                </span>
              )}
              {qr.password_protected && (
                <span
                  className="px-2 py-1 text-xs rounded-full bg-amber-500/20 text-amber-300"
                  title="Password protected"
                >
                  🔒 Protected
                </span>
              )}
              {qr.expires_at && (
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    new Date(qr.expires_at) <= new Date()
                      ? "bg-red-500/20 text-red-300"
                      : new Date(qr.expires_at).getTime() - Date.now() <
                        24 * 60 * 60 * 1000
                      ? "bg-yellow-500/20 text-yellow-300"
                      : "bg-orange-500/20 text-orange-300"
                  }`}
                  title={`Expires: ${new Date(qr.expires_at).toLocaleString()}`}
                >
                  {new Date(qr.expires_at) <= new Date()
                    ? "Expired"
                    : `Expires ${new Date(qr.expires_at).toLocaleDateString()}`}
                </span>
              )}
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
          </div>
          <p className="text-sm text-white/60 truncate">
            {qr.destination_url || qr.content}
          </p>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <BarChart3 className="w-4 h-4 text-purple-400" />
            <span className="text-white/60">
              {qr.scan_count}
              {qr.scan_limit && ` / ${qr.scan_limit}`} scans
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span className="text-white/60">
              {new Date(qr.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Scan Limit Progress Bar */}
        {qr.scan_limit && (
          <div className="space-y-1">
            <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  qr.scan_count >= qr.scan_limit
                    ? "bg-red-500"
                    : qr.scan_count / qr.scan_limit > 0.8
                    ? "bg-yellow-500"
                    : "bg-green-500"
                }`}
                style={{
                  width: `${Math.min(
                    (qr.scan_count / qr.scan_limit) * 100,
                    100
                  )}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-white/40">
              <span>
                {Math.round((qr.scan_count / qr.scan_limit) * 100)}% used
              </span>
              {qr.scan_limit_reset_schedule && (
                <span>Resets {qr.scan_limit_reset_schedule}</span>
              )}
            </div>
          </div>
        )}

        {/* Notes Preview */}
        {qr.notes && (
          <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
            <div className="flex items-start gap-2">
              <div className="text-white/40 text-xs mt-0.5">📝</div>
              <p className="text-sm text-white/70 line-clamp-2">{qr.notes}</p>
            </div>
          </div>
        )}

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

        {/* Action Buttons - Two Rows */}
        <div className="space-y-2 pt-2">
          {/* Primary Actions Row */}
          <div className="flex gap-2">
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
          </div>

          {/* Secondary Actions Row */}
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(qr)}
              className="flex-1 px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-all flex items-center justify-center gap-2 text-sm"
              title="Edit destination URL"
            >
              <Edit className="w-4 h-4 text-blue-400" />
            </button>
            <button
              onClick={() => onDuplicate(qr)}
              className="flex-1 px-3 py-2 bg-purple-500/10 border border-purple-500/20 rounded-lg hover:bg-purple-500/20 transition-all flex items-center justify-center gap-2 text-sm"
              title="Duplicate QR code"
            >
              <Copy className="w-4 h-4 text-purple-400" />
            </button>
            <button
              onClick={() => onToggleActive(qr.id, qr.is_active)}
              className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-sm"
              title={qr.is_active ? "Deactivate" : "Activate"}
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(qr.id)}
              className="flex-1 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-all flex items-center justify-center gap-2 text-sm"
              title="Delete QR code"
            >
              <Trash2 className="w-4 h-4 text-red-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Create QR Modal Component
function CreateQRModal({
  onClose,
  onSuccess,
  folders,
}: {
  onClose: () => void;
  onSuccess: () => void;
  folders: Folder[];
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
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [logoSize, setLogoSize] = useState(30); // Percentage of QR code
  const [dotStyle, setDotStyle] = useState<
    "square" | "rounded" | "dots" | "rounded-dots"
  >("square");
  const [cornerStyle, setCornerStyle] = useState<
    "square" | "rounded" | "extra-rounded"
  >("square");
  const [gradientType, setGradientType] = useState<
    "none" | "linear" | "radial"
  >("none");
  const [gradientColor1, setGradientColor1] = useState("#6366f1");
  const [gradientColor2, setGradientColor2] = useState("#ec4899");
  const [gradientRotation, setGradientRotation] = useState(45);
  const [frameStyle, setFrameStyle] = useState<
    "none" | "square" | "rounded" | "dots" | "inspire"
  >("none");
  const [frameColor, setFrameColor] = useState("#000000");
  const [frameText, setFrameText] = useState("");
  const [frameTextColor, setFrameTextColor] = useState("#000000");
  const [expiresAt, setExpiresAt] = useState("");
  const [expiredRedirectUrl, setExpiredRedirectUrl] = useState("");
  const [abTestingEnabled, setAbTestingEnabled] = useState(false);
  const [abVariants, setAbVariants] = useState<ABVariant[]>([
    {
      id: "variant-a",
      name: "Variant A",
      url: "",
      traffic_percentage: 50,
      scan_count: 0,
      conversion_count: 0,
    },
    {
      id: "variant-b",
      name: "Variant B",
      url: "",
      traffic_percentage: 50,
      scan_count: 0,
      conversion_count: 0,
    },
  ]);
  const [passwordProtected, setPasswordProtected] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordHint, setPasswordHint] = useState("");
  const [unlockLimit, setUnlockLimit] = useState<number | "">(10);
  const [scanLimitEnabled, setScanLimitEnabled] = useState(false);
  const [scanLimit, setScanLimit] = useState<number | "">(100);
  const [scanLimitResetSchedule, setScanLimitResetSchedule] = useState<
    "daily" | "weekly" | "monthly" | null
  >(null);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setLogoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Auto-upgrade error correction when logo is added
    if (errorCorrection === "L") {
      setErrorCorrection("M");
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview("");
  };

  const uploadLogo = async (): Promise<string | null> => {
    if (!logoFile) return null;

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // Create unique filename
      const fileExt = logoFile.name.split(".").pop();
      const fileName = `${session.user.id}/${Date.now()}.${fileExt}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from("qr-logos")
        .upload(fileName, logoFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        // If bucket doesn't exist, provide helpful error
        if (
          error.message.includes("not found") ||
          error.message.includes("Bucket")
        ) {
          alert(
            "⚠️ Storage bucket not set up yet. Please run the SQL from supabase/migrations/20241207_qr_logos_storage.sql in your Supabase dashboard SQL Editor."
          );
          throw new Error("Storage bucket not configured");
        }
        throw error;
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("qr-logos").getPublicUrl(data.path);

      return publicUrl;
    } catch (error) {
      console.error("Error uploading logo:", error);
      return null;
    }
  };

  const createQRCode = async () => {
    if (!name.trim() || !content.trim()) {
      alert("Please fill in all required fields");
      return;
    }

    setIsCreating(true);
    try {
      // Dev mode bypass - create mock QR code
      if (process.env.NEXT_PUBLIC_DEV_MODE === "true") {
        console.log("🔓 DEV_MODE: Creating QR code without auth");
        alert(
          "⚠️ Dev Mode: Database not connected. Set up Supabase to save QR codes."
        );
        setIsCreating(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // Upload logo if provided
      const logoUrl = await uploadLogo();

      // Prepare insert data
      const insertData: any = {
        user_id: session.user.id,
        name: name.trim(),
        content: content.trim(),
        destination_url: enableTracking ? content.trim() : null,
        size,
        foreground_color: fgColor,
        background_color: bgColor,
        logo_url: logoUrl,
        error_correction: errorCorrection,
      };

      // Add shape styles if they exist (requires migration)
      if (dotStyle) insertData.dot_style = dotStyle;
      if (cornerStyle) insertData.corner_style = cornerStyle;

      // Add gradient fields if enabled
      if (gradientType && gradientType !== "none") {
        insertData.gradient_type = gradientType;
        insertData.gradient_color1 = gradientColor1;
        insertData.gradient_color2 = gradientColor2;
        insertData.gradient_rotation = gradientRotation;
      }

      // Add frame fields if enabled
      if (frameStyle && frameStyle !== "none") {
        insertData.frame_style = frameStyle;
        insertData.frame_color = frameColor;
        insertData.frame_text = frameText || null;
        insertData.frame_text_color = frameTextColor;
      }

      // Add expiration fields if set
      if (expiresAt) {
        insertData.expires_at = new Date(expiresAt).toISOString();
        insertData.expired_redirect_url = expiredRedirectUrl || null;
      }

      // Add A/B testing fields if enabled
      if (abTestingEnabled && abVariants.length > 0) {
        const totalPercentage = abVariants.reduce(
          (sum, v) => sum + v.traffic_percentage,
          0
        );
        if (totalPercentage !== 100) {
          alert("A/B test traffic percentages must add up to 100%");
          return;
        }
        if (abVariants.some((v) => !v.url.trim())) {
          alert("All A/B test variants must have a URL");
          return;
        }
        insertData.ab_testing_enabled = true;
        insertData.ab_variants = abVariants;
      }

      // Add password protection fields if enabled
      if (passwordProtected) {
        if (!password.trim()) {
          alert("Password is required when password protection is enabled");
          return;
        }
        // Hash password using bcrypt (in production, do this server-side)
        // For now, we'll use a simple hash (SECURITY: Replace with bcrypt in production)
        const bcrypt = require("bcryptjs");
        const passwordHash = await bcrypt.hash(password, 10);
        insertData.password_protected = true;
        insertData.password_hash = passwordHash;
        insertData.password_hint = passwordHint.trim() || null;
        insertData.unlock_limit = unlockLimit || null;
        insertData.unlock_attempts = 0;
      }

      // Add scan limit fields if enabled
      if (scanLimitEnabled && scanLimit) {
        insertData.scan_limit = scanLimit;
        insertData.scan_limit_reset_schedule = scanLimitResetSchedule;
        insertData.last_reset_at = scanLimitResetSchedule
          ? new Date().toISOString()
          : null;
      }

      // Add folder assignment
      if (folderId) {
        insertData.folder_id = folderId;
      }

      // Add notes if provided
      if (notes.trim()) {
        insertData.notes = notes.trim();
      }

      // Insert QR code and get the ID back
      const { data: qrData, error } = await supabase
        .from("qr_codes")
        .insert(insertData)
        .select()
        .single();

      if (error) {
        // Check if it's a column doesn't exist error
        if (
          error.message.includes("dot_style") ||
          error.message.includes("corner_style")
        ) {
          alert(
            "⚠️ Shape columns not set up yet. Please run the SQL from supabase/migrations/20241208_qr_shapes.sql in your Supabase dashboard SQL Editor. Creating QR without custom shapes..."
          );
          // Try again without shape fields
          delete insertData.dot_style;
          delete insertData.corner_style;
          const { data: retryData, error: retryError } = await supabase
            .from("qr_codes")
            .insert(insertData)
            .select()
            .single();
          if (retryError) throw retryError;
          // Use retry data for the rest of the function
          Object.assign(qrData || {}, retryData);
        } else {
          throw error;
        }
      }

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
              <FramedQRCode
                value={content}
                size={200}
                level={errorCorrection}
                fgColor={fgColor}
                bgColor={bgColor}
                dotStyle={dotStyle}
                cornerStyle={cornerStyle}
                gradientType={gradientType}
                gradientColor1={gradientColor1}
                gradientColor2={gradientColor2}
                gradientRotation={gradientRotation}
                logoUrl={logoPreview}
                frameStyle={frameStyle}
                frameColor={frameColor}
                frameText={frameText}
                frameTextColor={frameTextColor}
              />
            </div>
          )}

          {/* QR Templates/Presets */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-3">
              Quick Start Templates
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Business Card */}
              <button
                type="button"
                onClick={() => {
                  setFgColor("#1e293b");
                  setBgColor("#ffffff");
                  setDotStyle("square");
                  setCornerStyle("square");
                  setGradientType("none");
                  setErrorCorrection("M");
                }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className="font-medium text-white/90 mb-1">
                  💼 Business Card
                </div>
                <div className="text-xs text-white/60">
                  Professional black & white
                </div>
              </button>

              {/* Social Media */}
              <button
                type="button"
                onClick={() => {
                  setFgColor("#000000");
                  setBgColor("#ffffff");
                  setDotStyle("rounded");
                  setCornerStyle("extra-rounded");
                  setGradientType("linear");
                  setGradientColor1("#ec4899");
                  setGradientColor2("#8b5cf6");
                  setGradientRotation(135);
                  setErrorCorrection("H");
                }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className="font-medium text-white/90 mb-1">
                  📱 Social Media
                </div>
                <div className="text-xs text-white/60">
                  Vibrant gradient style
                </div>
              </button>

              {/* Event Ticket */}
              <button
                type="button"
                onClick={() => {
                  setFgColor("#3b82f6");
                  setBgColor("#eff6ff");
                  setDotStyle("rounded");
                  setCornerStyle("rounded");
                  setGradientType("none");
                  setErrorCorrection("Q");
                }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className="font-medium text-white/90 mb-1">
                  🎫 Event Ticket
                </div>
                <div className="text-xs text-white/60">
                  Blue professional theme
                </div>
              </button>

              {/* Product Label */}
              <button
                type="button"
                onClick={() => {
                  setFgColor("#000000");
                  setBgColor("#ffffff");
                  setDotStyle("square");
                  setCornerStyle("square");
                  setGradientType("none");
                  setErrorCorrection("H");
                }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className="font-medium text-white/90 mb-1">
                  🏷️ Product Label
                </div>
                <div className="text-xs text-white/60">
                  High contrast, scannable
                </div>
              </button>

              {/* Modern Tech */}
              <button
                type="button"
                onClick={() => {
                  setFgColor("#06b6d4");
                  setBgColor("#ecfeff");
                  setDotStyle("dots");
                  setCornerStyle("extra-rounded");
                  setGradientType("radial");
                  setGradientColor1("#06b6d4");
                  setGradientColor2("#8b5cf6");
                  setErrorCorrection("H");
                }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className="font-medium text-white/90 mb-1">
                  🚀 Modern Tech
                </div>
                <div className="text-xs text-white/60">
                  Cyan gradient with dots
                </div>
              </button>

              {/* Elegant Dark */}
              <button
                type="button"
                onClick={() => {
                  setFgColor("#f9fafb");
                  setBgColor("#111827");
                  setDotStyle("rounded");
                  setCornerStyle("rounded");
                  setGradientType("linear");
                  setGradientColor1("#f9fafb");
                  setGradientColor2("#9ca3af");
                  setGradientRotation(45);
                  setErrorCorrection("M");
                }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className="font-medium text-white/90 mb-1">
                  🌙 Elegant Dark
                </div>
                <div className="text-xs text-white/60">Light on dark theme</div>
              </button>

              {/* Retro Gaming */}
              <button
                type="button"
                onClick={() => {
                  setFgColor("#10b981");
                  setBgColor("#064e3b");
                  setDotStyle("square");
                  setCornerStyle("square");
                  setGradientType("none");
                  setErrorCorrection("M");
                }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className="font-medium text-white/90 mb-1">
                  🎮 Retro Gaming
                </div>
                <div className="text-xs text-white/60">
                  Green terminal style
                </div>
              </button>

              {/* Warm Sunset */}
              <button
                type="button"
                onClick={() => {
                  setFgColor("#000000");
                  setBgColor("#ffffff");
                  setDotStyle("rounded-dots");
                  setCornerStyle("extra-rounded");
                  setGradientType("linear");
                  setGradientColor1("#f97316");
                  setGradientColor2("#eab308");
                  setGradientRotation(90);
                  setErrorCorrection("Q");
                }}
                className="p-4 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className="font-medium text-white/90 mb-1">
                  🌅 Warm Sunset
                </div>
                <div className="text-xs text-white/60">
                  Orange to yellow gradient
                </div>
              </button>
            </div>
            <p className="text-xs text-white/40 mt-2">
              Click a template to apply its styles. You can customize further
              below.
            </p>
          </div>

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

          {/* Shape Styles */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Dot Style
              </label>
              <select
                value={dotStyle}
                onChange={(e) => setDotStyle(e.target.value as any)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="square">Square (Classic)</option>
                <option value="rounded">Rounded Squares</option>
                <option value="dots">Dots (Circular)</option>
                <option value="rounded-dots">Small Dots</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Corner Style
              </label>
              <select
                value={cornerStyle}
                onChange={(e) => setCornerStyle(e.target.value as any)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="square">Square Corners</option>
                <option value="rounded">Rounded Corners</option>
                <option value="extra-rounded">Extra Rounded</option>
              </select>
            </div>
          </div>

          {/* Gradient Colors */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Gradient Type
              </label>
              <select
                value={gradientType}
                onChange={(e) => setGradientType(e.target.value as any)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="none">Solid Color (No Gradient)</option>
                <option value="linear">Linear Gradient</option>
                <option value="radial">Radial Gradient</option>
              </select>
            </div>

            {gradientType !== "none" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Gradient Color 1
                    </label>
                    <input
                      type="color"
                      value={gradientColor1}
                      onChange={(e) => setGradientColor1(e.target.value)}
                      className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Gradient Color 2
                    </label>
                    <input
                      type="color"
                      value={gradientColor2}
                      onChange={(e) => setGradientColor2(e.target.value)}
                      className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                {gradientType === "linear" && (
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Gradient Rotation: {gradientRotation}°
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={gradientRotation}
                      onChange={(e) =>
                        setGradientRotation(Number(e.target.value))
                      }
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-white/40 mt-1">
                      <span>0° (Horizontal)</span>
                      <span>90° (Vertical)</span>
                      <span>180°</span>
                    </div>
                  </div>
                )}
              </>
            )}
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
              <option value="M">Medium (15%) - Recommended for logos</option>
              <option value="Q">Quartile (25%) - Best for logos</option>
              <option value="H">High (30%) - Maximum logo size</option>
            </select>
            <p className="text-xs text-white/40 mt-1">
              {logoPreview
                ? "⚠️ Use Medium (M) or higher when adding logos for reliable scanning"
                : "Higher error correction allows logos to cover more of the QR code"}
            </p>
          </div>

          {/* Logo Upload */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Logo/Image Overlay (Optional)
              </label>
              {!logoPreview ? (
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    id="logo-upload"
                  />
                  <label
                    htmlFor="logo-upload"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-purple-500/50 transition-colors"
                  >
                    <Plus className="w-8 h-8 text-white/40 mb-2" />
                    <span className="text-sm text-white/60">
                      Upload Logo (PNG, JPG, SVG)
                    </span>
                    <span className="text-xs text-white/40 mt-1">
                      Max 2MB • Transparent backgrounds work best
                    </span>
                  </label>
                </div>
              ) : (
                <div className="relative">
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4 flex items-center gap-4">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="w-16 h-16 object-contain rounded bg-white/10"
                    />
                    <div className="flex-1">
                      <p className="text-sm text-white/80 font-medium">
                        {logoFile?.name}
                      </p>
                      <p className="text-xs text-white/40">
                        {logoFile && (logoFile.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                    <button
                      onClick={removeLogo}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>

                  {/* Logo Size Control */}
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Logo Size: {logoSize}%
                    </label>
                    <input
                      type="range"
                      min="15"
                      max="40"
                      value={logoSize}
                      onChange={(e) => setLogoSize(Number(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-white/40 mt-1">
                      <span>Small (15%)</span>
                      <span>Medium (25%)</span>
                      <span>Large (40%)</span>
                    </div>
                    <p className="text-xs text-white/40 mt-2">
                      ⚠️ Larger logos require higher error correction (Q or H)
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Frame/Border Styles */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Frame Style
              </label>
              <select
                value={frameStyle}
                onChange={(e) => setFrameStyle(e.target.value as any)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="none">No Frame</option>
                <option value="square">Square Frame</option>
                <option value="rounded">Rounded Frame</option>
                <option value="dots">Dotted Frame</option>
                <option value="inspire">Inspire Frame (Scan Me)</option>
              </select>
            </div>

            {frameStyle !== "none" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Frame Color
                    </label>
                    <input
                      type="color"
                      value={frameColor}
                      onChange={(e) => setFrameColor(e.target.value)}
                      className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Text Color
                    </label>
                    <input
                      type="color"
                      value={frameTextColor}
                      onChange={(e) => setFrameTextColor(e.target.value)}
                      className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Frame Text (Optional)
                  </label>
                  <input
                    type="text"
                    value={frameText}
                    onChange={(e) => setFrameText(e.target.value)}
                    placeholder="SCAN ME"
                    maxLength={30}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                  <p className="text-xs text-white/40 mt-1">
                    Add custom text around the QR code frame
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Expiration Settings */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Expiration Date (Optional)
              </label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
              <p className="text-xs text-white/40 mt-1">
                QR code will automatically disable after this date/time
              </p>
            </div>

            {expiresAt && (
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Expired Redirect URL (Optional)
                </label>
                <input
                  type="url"
                  value={expiredRedirectUrl}
                  onChange={(e) => setExpiredRedirectUrl(e.target.value)}
                  placeholder="https://example.com/expired"
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
                <p className="text-xs text-white/40 mt-1">
                  Where to redirect users when QR code is expired
                </p>
              </div>
            )}
          </div>

          {/* A/B Testing */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-white/80">
                A/B Testing
              </label>
              <button
                onClick={() => setAbTestingEnabled(!abTestingEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  abTestingEnabled ? "bg-purple-500" : "bg-white/20"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    abTestingEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-white/40">
              Split traffic between multiple destination URLs to test
              performance
            </p>

            {abTestingEnabled && (
              <div className="space-y-3">
                {abVariants.map((variant, index) => (
                  <div
                    key={variant.id}
                    className="p-4 bg-white/5 rounded-lg space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={variant.name}
                        onChange={(e) => {
                          const updated = [...abVariants];
                          updated[index].name = e.target.value;
                          setAbVariants(updated);
                        }}
                        placeholder="Variant Name"
                        className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                      {abVariants.length > 2 && (
                        <button
                          onClick={() => {
                            const updated = abVariants.filter(
                              (_, i) => i !== index
                            );
                            setAbVariants(updated);
                          }}
                          className="ml-2 p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <input
                      type="url"
                      value={variant.url}
                      onChange={(e) => {
                        const updated = [...abVariants];
                        updated[index].url = e.target.value;
                        setAbVariants(updated);
                      }}
                      placeholder="https://example.com/variant-a"
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />

                    <div>
                      <label className="block text-xs text-white/60 mb-1">
                        Traffic: {variant.traffic_percentage}%
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={variant.traffic_percentage}
                        onChange={(e) => {
                          const updated = [...abVariants];
                          updated[index].traffic_percentage = Number(
                            e.target.value
                          );
                          setAbVariants(updated);
                        }}
                        className="w-full"
                      />
                    </div>
                  </div>
                ))}

                <button
                  onClick={() => {
                    setAbVariants([
                      ...abVariants,
                      {
                        id: `variant-${Date.now()}`,
                        name: `Variant ${String.fromCharCode(
                          65 + abVariants.length
                        )}`,
                        url: "",
                        traffic_percentage: 0,
                        scan_count: 0,
                        conversion_count: 0,
                      },
                    ]);
                  }}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
                >
                  + Add Variant
                </button>

                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-xs text-blue-300">
                    Total traffic:{" "}
                    {abVariants.reduce(
                      (sum, v) => sum + v.traffic_percentage,
                      0
                    )}
                    % (must equal 100%)
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Password Protection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-white/80">
                Password Protection
              </label>
              <button
                onClick={() => setPasswordProtected(!passwordProtected)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  passwordProtected ? "bg-purple-500" : "bg-white/20"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    passwordProtected ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-white/40">
              Require a password before users can access the destination URL
            </p>

            {passwordProtected && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Password Hint (Optional)
                  </label>
                  <input
                    type="text"
                    value={passwordHint}
                    onChange={(e) => setPasswordHint(e.target.value)}
                    placeholder="e.g., Your favorite color"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                  <p className="text-xs text-white/40 mt-1">
                    Help users remember the password
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Max Unlock Attempts
                  </label>
                  <input
                    type="number"
                    value={unlockLimit}
                    onChange={(e) =>
                      setUnlockLimit(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    placeholder="Unlimited"
                    min="1"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                  <p className="text-xs text-white/40 mt-1">
                    Leave empty for unlimited attempts
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Folder Assignment */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Folder (Optional)
            </label>
            <select
              value={folderId || ""}
              onChange={(e) => setFolderId(e.target.value || null)}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            >
              <option value="">No Folder</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name} ({folder.qr_count} QRs)
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add internal notes about this QR code (campaign details, usage info, etc.)"
              rows={3}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            />
            <p className="text-xs text-white/40 mt-1">
              Internal notes for your reference - not visible to users
            </p>
          </div>

          {/* Scan Limits */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-white/80">
                Scan Limits
              </label>
              <button
                onClick={() => setScanLimitEnabled(!scanLimitEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  scanLimitEnabled ? "bg-purple-500" : "bg-white/20"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    scanLimitEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-white/40">
              Limit the number of scans allowed for this QR code
            </p>

            {scanLimitEnabled && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Maximum Scans *
                  </label>
                  <input
                    type="number"
                    value={scanLimit}
                    onChange={(e) =>
                      setScanLimit(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    placeholder="100"
                    min="1"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Reset Schedule
                  </label>
                  <select
                    value={scanLimitResetSchedule || ""}
                    onChange={(e) =>
                      setScanLimitResetSchedule(
                        (e.target.value || null) as
                          | "daily"
                          | "weekly"
                          | "monthly"
                          | null
                      )
                    }
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  >
                    <option value="">One-time limit (never resets)</option>
                    <option value="daily">Daily (resets at midnight)</option>
                    <option value="weekly">Weekly (resets Monday)</option>
                    <option value="monthly">Monthly (resets 1st)</option>
                  </select>
                  <p className="text-xs text-white/40 mt-1">
                    {scanLimitResetSchedule
                      ? "Scan count will reset automatically"
                      : "QR auto-disables when limit reached"}
                  </p>
                </div>
              </div>
            )}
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

// Edit QR Modal Component
function EditQRModal({
  qr,
  onClose,
  onSuccess,
}: {
  qr: QRCode;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(qr.name);
  const [destinationUrl, setDestinationUrl] = useState(
    qr.destination_url || qr.content
  );
  const [notes, setNotes] = useState(qr.notes || "");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>(qr.logo_url || "");
  const [removeLogo, setRemoveLogo] = useState(false);
  const [dotStyle, setDotStyle] = useState<
    "square" | "rounded" | "dots" | "rounded-dots"
  >(qr.dot_style || "square");
  const [cornerStyle, setCornerStyle] = useState<
    "square" | "rounded" | "extra-rounded"
  >(qr.corner_style || "square");
  const [gradientType, setGradientType] = useState<
    "none" | "linear" | "radial"
  >(qr.gradient_type || "none");
  const [gradientColor1, setGradientColor1] = useState(
    qr.gradient_color1 || "#6366f1"
  );
  const [gradientColor2, setGradientColor2] = useState(
    qr.gradient_color2 || "#ec4899"
  );
  const [gradientRotation, setGradientRotation] = useState(
    qr.gradient_rotation || 45
  );
  const [frameStyle, setFrameStyle] = useState<
    "none" | "square" | "rounded" | "dots" | "inspire"
  >(qr.frame_style || "none");
  const [frameColor, setFrameColor] = useState(qr.frame_color || "#000000");
  const [frameText, setFrameText] = useState(qr.frame_text || "");
  const [frameTextColor, setFrameTextColor] = useState(
    qr.frame_text_color || "#000000"
  );
  const [expiresAt, setExpiresAt] = useState(
    qr.expires_at ? new Date(qr.expires_at).toISOString().slice(0, 16) : ""
  );
  const [expiredRedirectUrl, setExpiredRedirectUrl] = useState(
    qr.expired_redirect_url || ""
  );
  const [abTestingEnabled, setAbTestingEnabled] = useState(
    qr.ab_testing_enabled || false
  );
  const [abVariants, setAbVariants] = useState<ABVariant[]>(
    qr.ab_variants || [
      {
        id: "variant-a",
        name: "Variant A",
        url: "",
        traffic_percentage: 50,
        scan_count: 0,
        conversion_count: 0,
      },
      {
        id: "variant-b",
        name: "Variant B",
        url: "",
        traffic_percentage: 50,
        scan_count: 0,
        conversion_count: 0,
      },
    ]
  );
  const [passwordProtected, setPasswordProtected] = useState(
    qr.password_protected || false
  );
  const [password, setPassword] = useState("");
  const [passwordHint, setPasswordHint] = useState(qr.password_hint || "");
  const [unlockLimit, setUnlockLimit] = useState<number | "">(
    qr.unlock_limit || ""
  );
  const [scanLimitEnabled, setScanLimitEnabled] = useState(!!qr.scan_limit);
  const [scanLimit, setScanLimit] = useState<number | "">(qr.scan_limit || 100);
  const [scanLimitResetSchedule, setScanLimitResetSchedule] = useState<
    "daily" | "weekly" | "monthly" | null
  >(qr.scan_limit_reset_schedule || null);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    setLogoFile(file);
    setRemoveLogo(false);
    const reader = new FileReader();
    reader.onload = (e) => {
      setLogoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setLogoPreview("");
    setRemoveLogo(true);
  };

  const uploadLogo = async (): Promise<string | null> => {
    if (!logoFile) return null;

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const fileExt = logoFile.name.split(".").pop();
      const fileName = `${session.user.id}/${Date.now()}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from("qr-logos")
        .upload(fileName, logoFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      const {
        data: { publicUrl },
      } = supabase.storage.from("qr-logos").getPublicUrl(data.path);

      return publicUrl;
    } catch (error) {
      console.error("Error uploading logo:", error);
      return null;
    }
  };

  const updateQRCode = async () => {
    if (!name.trim() || !destinationUrl.trim()) {
      alert("Please fill in all required fields");
      return;
    }

    setIsUpdating(true);
    try {
      // Dev mode bypass
      if (process.env.NEXT_PUBLIC_DEV_MODE === "true") {
        console.log("🔓 DEV_MODE: Updating QR code without auth");
        alert(
          "⚠️ Dev Mode: Database not connected. Set up Supabase to update QR codes."
        );
        setIsUpdating(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // Upload new logo if provided
      let logoUrl = qr.logo_url;
      if (logoFile) {
        logoUrl = await uploadLogo();
      } else if (removeLogo) {
        logoUrl = null;
      }

      // Update QR code
      const updateData: any = {
        name: name.trim(),
        destination_url: destinationUrl.trim(),
        notes: notes.trim() || null,
        logo_url: logoUrl,
      };

      // Add shape styles if columns exist (requires migration)
      if (dotStyle) updateData.dot_style = dotStyle;
      if (cornerStyle) updateData.corner_style = cornerStyle;

      // Add gradient fields if columns exist (requires migration)
      if (gradientType && gradientType !== "none") {
        updateData.gradient_type = gradientType;
        updateData.gradient_color1 = gradientColor1;
        updateData.gradient_color2 = gradientColor2;
        updateData.gradient_rotation = gradientRotation;
      } else {
        updateData.gradient_type = "none";
      }

      // Add frame fields if columns exist (requires migration)
      if (frameStyle && frameStyle !== "none") {
        updateData.frame_style = frameStyle;
        updateData.frame_color = frameColor;
        updateData.frame_text = frameText || null;
        updateData.frame_text_color = frameTextColor;
      } else {
        updateData.frame_style = "none";
      }

      // Add expiration fields if columns exist (requires migration)
      if (expiresAt) {
        updateData.expires_at = new Date(expiresAt).toISOString();
        updateData.expired_redirect_url = expiredRedirectUrl || null;
      } else {
        updateData.expires_at = null;
        updateData.expired_redirect_url = null;
      }

      // Add A/B testing fields if enabled
      if (abTestingEnabled && abVariants.length > 0) {
        const totalPercentage = abVariants.reduce(
          (sum, v) => sum + v.traffic_percentage,
          0
        );
        if (totalPercentage !== 100) {
          alert("A/B test traffic percentages must add up to 100%");
          setIsUpdating(false);
          return;
        }
        if (abVariants.some((v) => !v.url.trim())) {
          alert("All A/B test variants must have a URL");
          setIsUpdating(false);
          return;
        }
        updateData.ab_testing_enabled = true;
        updateData.ab_variants = abVariants;
      } else {
        updateData.ab_testing_enabled = false;
        updateData.ab_variants = null;
      }

      // Add password protection fields
      if (passwordProtected) {
        if (password.trim()) {
          // Only update password if a new one is provided
          const bcrypt = require("bcryptjs");
          const passwordHash = await bcrypt.hash(password, 10);
          updateData.password_hash = passwordHash;
        }
        updateData.password_protected = true;
        updateData.password_hint = passwordHint.trim() || null;
        updateData.unlock_limit = unlockLimit || null;
        // Reset unlock attempts when password settings are updated
        if (password.trim()) {
          updateData.unlock_attempts = 0;
        }
      } else {
        updateData.password_protected = false;
        updateData.password_hash = null;
        updateData.password_hint = null;
        updateData.unlock_limit = null;
        updateData.unlock_attempts = 0;
      }

      // Add scan limit fields
      if (scanLimitEnabled && scanLimit) {
        updateData.scan_limit = scanLimit;
        updateData.scan_limit_reset_schedule = scanLimitResetSchedule;
        // Set last_reset_at if reset schedule is enabled and not already set
        if (scanLimitResetSchedule && !qr.last_reset_at) {
          updateData.last_reset_at = new Date().toISOString();
        }
      } else {
        updateData.scan_limit = null;
        updateData.scan_limit_reset_schedule = null;
        updateData.last_reset_at = null;
      }

      const { error } = await supabase
        .from("qr_codes")
        .update(updateData)
        .eq("id", qr.id);

      if (error) {
        // Check if it's a column doesn't exist error
        if (
          error.message.includes("dot_style") ||
          error.message.includes("corner_style") ||
          error.message.includes("gradient_")
        ) {
          alert(
            "⚠️ Shape or gradient columns not set up yet. Please run the SQL from supabase/migrations/20241208_qr_shapes.sql and 20241209_qr_gradients.sql in your Supabase dashboard SQL Editor. Saving without customization changes..."
          );
          // Try again without shape and gradient fields
          delete updateData.dot_style;
          delete updateData.corner_style;
          delete updateData.gradient_type;
          delete updateData.gradient_color1;
          delete updateData.gradient_color2;
          delete updateData.gradient_rotation;
          const { error: retryError } = await supabase
            .from("qr_codes")
            .update(updateData)
            .eq("id", qr.id);
          if (retryError) throw retryError;
        } else {
          throw error;
        }
      }

      onSuccess();
    } catch (error) {
      console.error("Error updating QR code:", error);
      alert("Failed to update QR code");
    } finally {
      setIsUpdating(false);
    }
  };

  const isDynamic = qr.destination_url !== null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#0a0e27] border border-white/10 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold">Edit QR Code</h2>
          <p className="text-white/60 text-sm mt-1">
            Update destination URL without changing the QR code
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Dynamic QR Badge */}
          {isDynamic && (
            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-blue-300 font-medium mb-1">
                <Edit className="w-4 h-4" />
                Dynamic QR Code
              </div>
              <p className="text-sm text-white/60">
                This QR code uses tracking. You can update the destination URL
                at any time without reprinting the code.
              </p>
            </div>
          )}

          {/* Static QR Warning */}
          {!isDynamic && (
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-300 font-medium mb-1">
                ⚠️ Static QR Code
              </div>
              <p className="text-sm text-white/60">
                This QR code contains the URL directly. Changes here won't
                affect existing printed codes. Consider enabling tracking for
                dynamic updates.
              </p>
            </div>
          )}

          {/* QR Preview */}
          <div className="bg-white p-6 rounded-lg flex items-center justify-center">
            <FramedQRCode
              value={qr.content}
              size={200}
              level={qr.error_correction}
              fgColor={qr.foreground_color}
              bgColor={qr.background_color}
              dotStyle={dotStyle}
              cornerStyle={cornerStyle}
              gradientType={gradientType}
              gradientColor1={gradientColor1}
              gradientColor2={gradientColor2}
              gradientRotation={gradientRotation}
              logoUrl={logoPreview && !removeLogo ? logoPreview : null}
              frameStyle={frameStyle}
              frameColor={frameColor}
              frameText={frameText}
              frameTextColor={frameTextColor}
            />
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My QR Code"
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            />
          </div>

          {/* Destination URL */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Destination URL{" "}
              {isDynamic && <span className="text-blue-400">(Dynamic)</span>}
            </label>
            <textarea
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              placeholder="https://example.com"
              rows={3}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            />
            <p className="text-xs text-white/40 mt-1">
              {isDynamic
                ? "Changes will take effect immediately for all scans"
                : "This URL is embedded in the QR code and cannot be changed"}
            </p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this QR code..."
              rows={3}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            />
          </div>

          {/* Logo Management */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Logo/Image Overlay
            </label>
            {!logoPreview || removeLogo ? (
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload-edit"
                />
                <label
                  htmlFor="logo-upload-edit"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-purple-500/50 transition-colors"
                >
                  <Plus className="w-8 h-8 text-white/40 mb-2" />
                  <span className="text-sm text-white/60">
                    {qr.logo_url && !removeLogo ? "Change Logo" : "Upload Logo"}
                  </span>
                  <span className="text-xs text-white/40 mt-1">
                    Max 2MB • PNG, JPG, SVG
                  </span>
                </label>
              </div>
            ) : (
              <div className="bg-white/5 border border-white/10 rounded-lg p-4 flex items-center gap-4">
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  className="w-16 h-16 object-contain rounded bg-white/10"
                />
                <div className="flex-1">
                  <p className="text-sm text-white/80 font-medium">
                    {logoFile ? logoFile.name : "Current Logo"}
                  </p>
                  {logoFile && (
                    <p className="text-xs text-white/40">
                      {(logoFile.size / 1024).toFixed(0)} KB
                    </p>
                  )}
                </div>
                <button
                  onClick={handleRemoveLogo}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            )}
          </div>

          {/* Shape Styles */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Dot Style
              </label>
              <select
                value={dotStyle}
                onChange={(e) => setDotStyle(e.target.value as any)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="square">Square (Classic)</option>
                <option value="rounded">Rounded Squares</option>
                <option value="dots">Dots (Circular)</option>
                <option value="rounded-dots">Small Dots</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Corner Style
              </label>
              <select
                value={cornerStyle}
                onChange={(e) => setCornerStyle(e.target.value as any)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="square">Square Corners</option>
                <option value="rounded">Rounded Corners</option>
                <option value="extra-rounded">Extra Rounded</option>
              </select>
            </div>
          </div>

          {/* Gradient Colors */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Gradient Type
              </label>
              <select
                value={gradientType}
                onChange={(e) => setGradientType(e.target.value as any)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="none">Solid Color (No Gradient)</option>
                <option value="linear">Linear Gradient</option>
                <option value="radial">Radial Gradient</option>
              </select>
            </div>

            {gradientType !== "none" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Gradient Color 1
                    </label>
                    <input
                      type="color"
                      value={gradientColor1}
                      onChange={(e) => setGradientColor1(e.target.value)}
                      className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Gradient Color 2
                    </label>
                    <input
                      type="color"
                      value={gradientColor2}
                      onChange={(e) => setGradientColor2(e.target.value)}
                      className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                {gradientType === "linear" && (
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Gradient Rotation: {gradientRotation}°
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={gradientRotation}
                      onChange={(e) =>
                        setGradientRotation(Number(e.target.value))
                      }
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-white/40 mt-1">
                      <span>0° (Horizontal)</span>
                      <span>90° (Vertical)</span>
                      <span>180°</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Frame/Border Styles */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Frame Style
              </label>
              <select
                value={frameStyle}
                onChange={(e) => setFrameStyle(e.target.value as any)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="none">No Frame</option>
                <option value="square">Square Frame</option>
                <option value="rounded">Rounded Frame</option>
                <option value="dots">Dotted Frame</option>
                <option value="inspire">Inspire Frame (Scan Me)</option>
              </select>
            </div>

            {frameStyle !== "none" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Frame Color
                    </label>
                    <input
                      type="color"
                      value={frameColor}
                      onChange={(e) => setFrameColor(e.target.value)}
                      className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">
                      Text Color
                    </label>
                    <input
                      type="color"
                      value={frameTextColor}
                      onChange={(e) => setFrameTextColor(e.target.value)}
                      className="w-full h-10 bg-white/5 border border-white/10 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Frame Text (Optional)
                  </label>
                  <input
                    type="text"
                    value={frameText}
                    onChange={(e) => setFrameText(e.target.value)}
                    placeholder="SCAN ME"
                    maxLength={30}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                  <p className="text-xs text-white/40 mt-1">
                    Add custom text around the QR code frame
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Expiration Settings */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Expiration Date (Optional)
              </label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
              <p className="text-xs text-white/40 mt-1">
                QR code will automatically disable after this date/time
              </p>
            </div>

            {expiresAt && (
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Expired Redirect URL (Optional)
                </label>
                <input
                  type="url"
                  value={expiredRedirectUrl}
                  onChange={(e) => setExpiredRedirectUrl(e.target.value)}
                  placeholder="https://example.com/expired"
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
                <p className="text-xs text-white/40 mt-1">
                  Where to redirect users when QR code is expired
                </p>
              </div>
            )}
          </div>

          {/* A/B Testing */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-white/80">
                A/B Testing
              </label>
              <button
                onClick={() => setAbTestingEnabled(!abTestingEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  abTestingEnabled ? "bg-purple-500" : "bg-white/20"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    abTestingEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-white/40">
              Split traffic between multiple destination URLs to test
              performance
            </p>

            {abTestingEnabled && (
              <div className="space-y-3">
                {abVariants.map((variant, index) => (
                  <div
                    key={variant.id}
                    className="p-4 bg-white/5 rounded-lg space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={variant.name}
                        onChange={(e) => {
                          const updated = [...abVariants];
                          updated[index].name = e.target.value;
                          setAbVariants(updated);
                        }}
                        placeholder="Variant Name"
                        className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                      />
                      {abVariants.length > 2 && (
                        <button
                          onClick={() => {
                            const updated = abVariants.filter(
                              (_, i) => i !== index
                            );
                            setAbVariants(updated);
                          }}
                          className="ml-2 p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <input
                      type="url"
                      value={variant.url}
                      onChange={(e) => {
                        const updated = [...abVariants];
                        updated[index].url = e.target.value;
                        setAbVariants(updated);
                      }}
                      placeholder="https://example.com/variant-a"
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />

                    <div>
                      <label className="block text-xs text-white/60 mb-1">
                        Traffic: {variant.traffic_percentage}%
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={variant.traffic_percentage}
                        onChange={(e) => {
                          const updated = [...abVariants];
                          updated[index].traffic_percentage = Number(
                            e.target.value
                          );
                          setAbVariants(updated);
                        }}
                        className="w-full"
                      />
                    </div>

                    {variant.scan_count > 0 && (
                      <div className="pt-2 border-t border-white/10 text-xs text-white/60">
                        {variant.scan_count} scans ({variant.conversion_count}{" "}
                        conversions)
                      </div>
                    )}
                  </div>
                ))}

                <button
                  onClick={() => {
                    setAbVariants([
                      ...abVariants,
                      {
                        id: `variant-${Date.now()}`,
                        name: `Variant ${String.fromCharCode(
                          65 + abVariants.length
                        )}`,
                        url: "",
                        traffic_percentage: 0,
                        scan_count: 0,
                        conversion_count: 0,
                      },
                    ]);
                  }}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
                >
                  + Add Variant
                </button>

                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-xs text-blue-300">
                    Total traffic:{" "}
                    {abVariants.reduce(
                      (sum, v) => sum + v.traffic_percentage,
                      0
                    )}
                    % (must equal 100%)
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Password Protection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-white/80">
                Password Protection
              </label>
              <button
                onClick={() => setPasswordProtected(!passwordProtected)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  passwordProtected ? "bg-purple-500" : "bg-white/20"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    passwordProtected ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-white/40">
              Require a password before users can access the destination URL
            </p>

            {passwordProtected && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    New Password {!qr.password_hash && "*"}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      qr.password_hash
                        ? "Leave blank to keep current password"
                        : "Enter password"
                    }
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                  {qr.password_hash && (
                    <p className="text-xs text-white/40 mt-1">
                      Leave blank to keep existing password
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Password Hint (Optional)
                  </label>
                  <input
                    type="text"
                    value={passwordHint}
                    onChange={(e) => setPasswordHint(e.target.value)}
                    placeholder="e.g., Your favorite color"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Max Unlock Attempts
                  </label>
                  <input
                    type="number"
                    value={unlockLimit}
                    onChange={(e) =>
                      setUnlockLimit(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    placeholder="Unlimited"
                    min="1"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                  <p className="text-xs text-white/40 mt-1">
                    Leave empty for unlimited attempts
                  </p>
                </div>

                {qr.unlock_attempts > 0 && (
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <p className="text-xs text-yellow-300">
                      Failed attempts: {qr.unlock_attempts}
                      {qr.unlock_limit &&
                        ` / ${qr.unlock_limit} (${
                          qr.unlock_limit - qr.unlock_attempts
                        } remaining)`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Scan Limits */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-white/80">
                Scan Limits
              </label>
              <button
                onClick={() => setScanLimitEnabled(!scanLimitEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  scanLimitEnabled ? "bg-purple-500" : "bg-white/20"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    scanLimitEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
            <p className="text-xs text-white/40">
              Limit the number of scans allowed for this QR code
            </p>

            {scanLimitEnabled && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Maximum Scans *
                  </label>
                  <input
                    type="number"
                    value={scanLimit}
                    onChange={(e) =>
                      setScanLimit(
                        e.target.value === "" ? "" : Number(e.target.value)
                      )
                    }
                    placeholder="100"
                    min="1"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Reset Schedule
                  </label>
                  <select
                    value={scanLimitResetSchedule || ""}
                    onChange={(e) =>
                      setScanLimitResetSchedule(
                        (e.target.value || null) as
                          | "daily"
                          | "weekly"
                          | "monthly"
                          | null
                      )
                    }
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  >
                    <option value="">One-time limit (never resets)</option>
                    <option value="daily">Daily (resets at midnight)</option>
                    <option value="weekly">Weekly (resets Monday)</option>
                    <option value="monthly">Monthly (resets 1st)</option>
                  </select>
                  <p className="text-xs text-white/40 mt-1">
                    {scanLimitResetSchedule
                      ? "Scan count will reset automatically"
                      : "QR auto-disables when limit reached"}
                  </p>
                </div>

                {qr.scan_limit && (
                  <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <p className="text-xs text-blue-300">
                      Current usage: {qr.scan_count} / {qr.scan_limit} scans (
                      {Math.round((qr.scan_count / qr.scan_limit) * 100)}%)
                    </p>
                    {qr.last_reset_at && (
                      <p className="text-xs text-blue-300/60 mt-1">
                        Last reset:{" "}
                        {new Date(qr.last_reset_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-lg">
            <div>
              <div className="text-sm text-white/60">Total Scans</div>
              <div className="text-2xl font-bold text-white">
                {qr.scan_count}
              </div>
            </div>
            <div>
              <div className="text-sm text-white/60">Status</div>
              <div className="text-2xl font-bold">
                <span
                  className={qr.is_active ? "text-green-400" : "text-gray-400"}
                >
                  {qr.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-white/10 flex gap-3">
          <button
            onClick={onClose}
            disabled={isUpdating}
            className="flex-1 px-6 py-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={updateQRCode}
            disabled={isUpdating}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all disabled:opacity-50"
          >
            {isUpdating ? "Updating..." : "Update QR Code"}
          </button>
        </div>
      </div>
    </div>
  );
}
