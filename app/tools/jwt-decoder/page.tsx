"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Shield, AlertTriangle } from "lucide-react";

interface DecodedJWT {
  header: any;
  payload: any;
  signature: string;
  isValid: boolean;
  error?: string;
}

export default function JWTDecoderPage() {
  const [jwt, setJWT] = useState("");
  const [decoded, setDecoded] = useState<DecodedJWT | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (jwt) {
      decodeJWT(jwt);
    } else {
      setDecoded(null);
    }
  }, [jwt]);

  const decodeJWT = (token: string) => {
    try {
      const parts = token.trim().split(".");

      if (parts.length !== 3) {
        setDecoded({
          header: null,
          payload: null,
          signature: "",
          isValid: false,
          error: "Invalid JWT format. JWT must have 3 parts separated by dots.",
        });
        return;
      }

      const [headerB64, payloadB64, signature] = parts;

      // Decode Base64URL
      const base64UrlDecode = (str: string) => {
        // Replace URL-safe characters
        let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
        // Pad with =
        while (base64.length % 4) {
          base64 += "=";
        }
        // Decode
        try {
          return JSON.parse(atob(base64));
        } catch {
          throw new Error("Invalid Base64 encoding");
        }
      };

      const header = base64UrlDecode(headerB64);
      const payload = base64UrlDecode(payloadB64);

      setDecoded({
        header,
        payload,
        signature,
        isValid: true,
      });
    } catch (error) {
      setDecoded({
        header: null,
        payload: null,
        signature: "",
        isValid: false,
        error: error instanceof Error ? error.message : "Error decoding JWT",
      });
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const isExpired = (exp?: number): boolean => {
    if (!exp) return false;
    return Date.now() / 1000 > exp;
  };

  const loadExample = () => {
    const example =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjIsInJvbGUiOiJ1c2VyIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
    setJWT(example);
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
            <Shield className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">JWT Decoder</h1>
          </div>
          <p className="text-white/60 text-lg">
            Decode and inspect JSON Web Tokens (JWT) to view header and payload
            claims.
          </p>
        </div>

        {/* Decoder */}
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Security Warning */}
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-200/80">
              <strong className="text-yellow-200">Security Notice:</strong> This
              tool only decodes JWTs. It does NOT verify signatures. Never paste
              sensitive tokens on untrusted websites. All processing happens
              locally in your browser.
            </div>
          </div>

          {/* JWT Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white/80">
                JWT Token
              </label>
              <button
                onClick={loadExample}
                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-xs"
              >
                Load Example
              </button>
            </div>
            <textarea
              value={jwt}
              onChange={(e) => setJWT(e.target.value)}
              placeholder="Paste JWT token here...&#10;&#10;Example:&#10;eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIn0.signature"
              className="w-full h-32 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none font-mono text-sm"
            />
          </div>

          {/* Decoded Content */}
          {decoded && (
            <>
              {/* Error */}
              {decoded.error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-200">{decoded.error}</div>
                </div>
              )}

              {/* Header */}
              {decoded.header && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Header</h3>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          JSON.stringify(decoded.header, null, 2),
                          "header"
                        )
                      }
                      className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
                      title="Copy header"
                    >
                      {copied === "header" ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white/60" />
                      )}
                    </button>
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded-lg overflow-x-auto">
                    <pre className="text-sm text-white/90 font-mono">
                      {JSON.stringify(decoded.header, null, 2)}
                    </pre>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    {decoded.header.alg && (
                      <div className="flex justify-between p-2 bg-white/5 rounded">
                        <span className="text-white/60">Algorithm:</span>
                        <span className="text-white/90 font-mono">
                          {decoded.header.alg}
                        </span>
                      </div>
                    )}
                    {decoded.header.typ && (
                      <div className="flex justify-between p-2 bg-white/5 rounded">
                        <span className="text-white/60">Type:</span>
                        <span className="text-white/90 font-mono">
                          {decoded.header.typ}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Payload */}
              {decoded.payload && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Payload</h3>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          JSON.stringify(decoded.payload, null, 2),
                          "payload"
                        )
                      }
                      className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all"
                      title="Copy payload"
                    >
                      {copied === "payload" ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white/60" />
                      )}
                    </button>
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded-lg overflow-x-auto">
                    <pre className="text-sm text-white/90 font-mono">
                      {JSON.stringify(decoded.payload, null, 2)}
                    </pre>
                  </div>

                  {/* Standard Claims */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-white/80">
                      Standard Claims
                    </h4>
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      {decoded.payload.iss && (
                        <div className="flex justify-between p-2 bg-white/5 rounded">
                          <span className="text-white/60">Issuer (iss):</span>
                          <span className="text-white/90 font-mono">
                            {decoded.payload.iss}
                          </span>
                        </div>
                      )}
                      {decoded.payload.sub && (
                        <div className="flex justify-between p-2 bg-white/5 rounded">
                          <span className="text-white/60">Subject (sub):</span>
                          <span className="text-white/90 font-mono">
                            {decoded.payload.sub}
                          </span>
                        </div>
                      )}
                      {decoded.payload.aud && (
                        <div className="flex justify-between p-2 bg-white/5 rounded">
                          <span className="text-white/60">Audience (aud):</span>
                          <span className="text-white/90 font-mono">
                            {decoded.payload.aud}
                          </span>
                        </div>
                      )}
                      {decoded.payload.exp && (
                        <div className="flex justify-between p-2 bg-white/5 rounded">
                          <span className="text-white/60">
                            Expiration (exp):
                          </span>
                          <div className="text-right">
                            <div className="text-white/90 font-mono">
                              {formatTimestamp(decoded.payload.exp)}
                            </div>
                            {isExpired(decoded.payload.exp) && (
                              <div className="text-xs text-red-400 mt-1">
                                Expired
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {decoded.payload.iat && (
                        <div className="flex justify-between p-2 bg-white/5 rounded">
                          <span className="text-white/60">
                            Issued At (iat):
                          </span>
                          <span className="text-white/90 font-mono">
                            {formatTimestamp(decoded.payload.iat)}
                          </span>
                        </div>
                      )}
                      {decoded.payload.nbf && (
                        <div className="flex justify-between p-2 bg-white/5 rounded">
                          <span className="text-white/60">
                            Not Before (nbf):
                          </span>
                          <span className="text-white/90 font-mono">
                            {formatTimestamp(decoded.payload.nbf)}
                          </span>
                        </div>
                      )}
                      {decoded.payload.jti && (
                        <div className="flex justify-between p-2 bg-white/5 rounded">
                          <span className="text-white/60">JWT ID (jti):</span>
                          <span className="text-white/90 font-mono">
                            {decoded.payload.jti}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Signature */}
              {decoded.signature && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
                  <h3 className="text-lg font-semibold">Signature</h3>
                  <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                    <code className="text-sm text-white/90 font-mono break-all">
                      {decoded.signature}
                    </code>
                  </div>
                  <p className="text-xs text-white/60">
                    The signature is used to verify that the token hasn&apos;t
                    been tampered with. This tool does not perform signature
                    verification.
                  </p>
                </div>
              )}
            </>
          )}

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              About JSON Web Tokens (JWT)
            </h3>
            <div className="space-y-3">
              <p>
                A JWT is a compact, URL-safe means of representing claims
                between two parties. It consists of three parts separated by
                dots: Header, Payload, and Signature.
              </p>
              <p>
                <strong className="text-white/80">Structure:</strong>{" "}
                header.payload.signature
              </p>
              <p>
                <strong className="text-white/80">Common Claims:</strong>
              </p>
              <ul className="space-y-1 list-disc list-inside">
                <li>
                  <strong>iss</strong> - Issuer: who created the token
                </li>
                <li>
                  <strong>sub</strong> - Subject: who the token is about
                </li>
                <li>
                  <strong>aud</strong> - Audience: who the token is intended for
                </li>
                <li>
                  <strong>exp</strong> - Expiration: when the token expires
                </li>
                <li>
                  <strong>iat</strong> - Issued At: when the token was created
                </li>
                <li>
                  <strong>nbf</strong> - Not Before: when the token becomes
                  valid
                </li>
              </ul>
              <p>
                <strong className="text-white/80">Use cases:</strong>{" "}
                Authentication, information exchange, API authorization, single
                sign-on (SSO), and stateless sessions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
