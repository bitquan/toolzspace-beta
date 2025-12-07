"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Lock, Eye, EyeOff, AlertCircle } from "lucide-react";

export default function QRUnlockPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qrId = searchParams.get("id");

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");
  const [qrData, setQrData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!qrId) {
      setError("Invalid QR code");
      setIsLoading(false);
      return;
    }

    loadQRData();
  }, [qrId]);

  const loadQRData = async () => {
    try {
      const { data, error } = await supabase
        .from("qr_codes")
        .select("*")
        .eq("id", qrId)
        .single();

      if (error || !data) {
        setError("QR code not found");
        return;
      }

      // Check if QR is active
      if (!data.is_active) {
        setError("This QR code is inactive");
        return;
      }

      // Check expiration
      if (data.expires_at && new Date(data.expires_at) <= new Date()) {
        if (data.expired_redirect_url) {
          window.location.href = data.expired_redirect_url;
          return;
        }
        setError("This QR code has expired");
        return;
      }

      // Check if password protected
      if (!data.password_protected) {
        // No password needed, redirect directly
        if (data.destination_url) {
          window.location.href = data.destination_url;
        } else {
          setError("No destination URL configured");
        }
        return;
      }

      // Check unlock limit
      if (data.unlock_limit && data.unlock_attempts >= data.unlock_limit) {
        setError("Maximum unlock attempts exceeded. This QR code is locked.");
        return;
      }

      setQrData(data);
    } catch (err) {
      console.error("Error loading QR data:", err);
      setError("Failed to load QR code");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsVerifying(true);

    try {
      if (!password.trim()) {
        setError("Please enter a password");
        setIsVerifying(false);
        return;
      }

      // Verify password using bcrypt
      const bcrypt = require("bcryptjs");
      const isMatch = await bcrypt.compare(password, qrData.password_hash);

      if (isMatch) {
        // Password correct - increment scan count and redirect
        await supabase
          .from("qr_codes")
          .update({
            scan_count: qrData.scan_count + 1,
            last_scanned_at: new Date().toISOString(),
            unlock_attempts: 0, // Reset attempts on success
          })
          .eq("id", qrId);

        // Log scan
        await supabase.from("qr_scans").insert({
          qr_code_id: qrId,
          scanned_at: new Date().toISOString(),
          user_agent:
            typeof navigator !== "undefined" ? navigator.userAgent : "unknown",
          ip_address: "unknown",
        });

        // Redirect to destination
        if (qrData.destination_url) {
          window.location.href = qrData.destination_url;
        } else {
          setError("No destination URL configured");
        }
      } else {
        // Password incorrect - increment attempts
        const newAttempts = qrData.unlock_attempts + 1;
        await supabase
          .from("qr_codes")
          .update({ unlock_attempts: newAttempts })
          .eq("id", qrId);

        const remainingAttempts = qrData.unlock_limit
          ? qrData.unlock_limit - newAttempts
          : null;

        if (remainingAttempts !== null && remainingAttempts <= 0) {
          setError(
            "Maximum unlock attempts exceeded. This QR code is now locked."
          );
        } else if (remainingAttempts !== null) {
          setError(
            `Incorrect password. ${remainingAttempts} attempt${
              remainingAttempts !== 1 ? "s" : ""
            } remaining.`
          );
        } else {
          setError("Incorrect password. Please try again.");
        }

        setPassword("");
        setQrData({ ...qrData, unlock_attempts: newAttempts });
      }
    } catch (err) {
      console.error("Unlock error:", err);
      setError("Failed to verify password");
    } finally {
      setIsVerifying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }

  if (error && !qrData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-8 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-white/60">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-8 max-w-md w-full">
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center">
            <Lock className="w-8 h-8 text-purple-300" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-white text-center mb-2">
          Protected QR Code
        </h1>
        <p className="text-white/60 text-center mb-6">
          This QR code requires a password to access
        </p>

        {qrData?.password_hint && (
          <div className="mb-6 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <p className="text-sm text-blue-300">
              <strong>Hint:</strong> {qrData.password_hint}
            </p>
          </div>
        )}

        <form onSubmit={handleUnlock} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                disabled={isVerifying}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/60"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          {qrData?.unlock_limit && (
            <div className="text-xs text-white/40 text-center">
              Attempts remaining: {qrData.unlock_limit - qrData.unlock_attempts}
            </div>
          )}

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 font-medium text-white"
          >
            {isVerifying ? "Verifying..." : "Unlock"}
          </button>
        </form>
      </div>
    </div>
  );
}
