"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Copy, Check, Hash } from "lucide-react";

type HashAlgorithm = "md5" | "sha1" | "sha256" | "sha512";

export default function HashGeneratorPage() {
  const [input, setInput] = useState("");
  const [hashes, setHashes] = useState<Record<HashAlgorithm, string>>({
    md5: "",
    sha1: "",
    sha256: "",
    sha512: "",
  });
  const [copiedAlgo, setCopiedAlgo] = useState<HashAlgorithm | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!input) {
      setHashes({ md5: "", sha1: "", sha256: "", sha512: "" });
      return;
    }

    setIsLoading(true);
    generateHashes(input);
  }, [input]);

  const generateHashes = async (text: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);

    try {
      // Generate SHA hashes using Web Crypto API
      const [sha1Hash, sha256Hash, sha512Hash] = await Promise.all([
        crypto.subtle.digest("SHA-1", data),
        crypto.subtle.digest("SHA-256", data),
        crypto.subtle.digest("SHA-512", data),
      ]);

      // MD5 implementation (for compatibility)
      const md5Hash = md5(text);

      setHashes({
        md5: md5Hash,
        sha1: arrayBufferToHex(sha1Hash),
        sha256: arrayBufferToHex(sha256Hash),
        sha512: arrayBufferToHex(sha512Hash),
      });
    } catch (error) {
      console.error("Error generating hashes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const arrayBufferToHex = (buffer: ArrayBuffer): string => {
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  };

  // Simple MD5 implementation
  const md5 = (str: string): string => {
    const rotateLeft = (n: number, s: number) => (n << s) | (n >>> (32 - s));

    const addUnsigned = (a: number, b: number) => {
      const lsw = (a & 0xffff) + (b & 0xffff);
      const msw = (a >> 16) + (b >> 16) + (lsw >> 16);
      return (msw << 16) | (lsw & 0xffff);
    };

    const F = (x: number, y: number, z: number) => (x & y) | (~x & z);
    const G = (x: number, y: number, z: number) => (x & z) | (y & ~z);
    const H = (x: number, y: number, z: number) => x ^ y ^ z;
    const I = (x: number, y: number, z: number) => y ^ (x | ~z);

    const FF = (
      a: number,
      b: number,
      c: number,
      d: number,
      x: number,
      s: number,
      ac: number
    ) => {
      a = addUnsigned(a, addUnsigned(addUnsigned(F(b, c, d), x), ac));
      return addUnsigned(rotateLeft(a, s), b);
    };

    const GG = (
      a: number,
      b: number,
      c: number,
      d: number,
      x: number,
      s: number,
      ac: number
    ) => {
      a = addUnsigned(a, addUnsigned(addUnsigned(G(b, c, d), x), ac));
      return addUnsigned(rotateLeft(a, s), b);
    };

    const HH = (
      a: number,
      b: number,
      c: number,
      d: number,
      x: number,
      s: number,
      ac: number
    ) => {
      a = addUnsigned(a, addUnsigned(addUnsigned(H(b, c, d), x), ac));
      return addUnsigned(rotateLeft(a, s), b);
    };

    const II = (
      a: number,
      b: number,
      c: number,
      d: number,
      x: number,
      s: number,
      ac: number
    ) => {
      a = addUnsigned(a, addUnsigned(addUnsigned(I(b, c, d), x), ac));
      return addUnsigned(rotateLeft(a, s), b);
    };

    const convertToWordArray = (str: string) => {
      const wordArray: number[] = [];
      const len = str.length * 8;
      for (let i = 0; i < len; i += 8) {
        wordArray[i >> 5] |= (str.charCodeAt(i / 8) & 0xff) << i % 32;
      }
      return wordArray;
    };

    const wordArray = convertToWordArray(str);
    const bitLenHi = (str.length * 8) >>> 29;
    const bitLenLo = (str.length * 8) << 3;

    wordArray[(((str.length + 8) >>> 6) << 4) + 14] = bitLenHi;
    wordArray[(((str.length + 8) >>> 6) << 4) + 15] = bitLenLo;

    let a = 0x67452301;
    let b = 0xefcdab89;
    let c = 0x98badcfe;
    let d = 0x10325476;

    for (let k = 0; k < wordArray.length; k += 16) {
      const AA = a;
      const BB = b;
      const CC = c;
      const DD = d;

      a = FF(a, b, c, d, wordArray[k + 0], 7, 0xd76aa478);
      d = FF(d, a, b, c, wordArray[k + 1], 12, 0xe8c7b756);
      c = FF(c, d, a, b, wordArray[k + 2], 17, 0x242070db);
      b = FF(b, c, d, a, wordArray[k + 3], 22, 0xc1bdceee);
      a = FF(a, b, c, d, wordArray[k + 4], 7, 0xf57c0faf);
      d = FF(d, a, b, c, wordArray[k + 5], 12, 0x4787c62a);
      c = FF(c, d, a, b, wordArray[k + 6], 17, 0xa8304613);
      b = FF(b, c, d, a, wordArray[k + 7], 22, 0xfd469501);
      a = FF(a, b, c, d, wordArray[k + 8], 7, 0x698098d8);
      d = FF(d, a, b, c, wordArray[k + 9], 12, 0x8b44f7af);
      c = FF(c, d, a, b, wordArray[k + 10], 17, 0xffff5bb1);
      b = FF(b, c, d, a, wordArray[k + 11], 22, 0x895cd7be);
      a = FF(a, b, c, d, wordArray[k + 12], 7, 0x6b901122);
      d = FF(d, a, b, c, wordArray[k + 13], 12, 0xfd987193);
      c = FF(c, d, a, b, wordArray[k + 14], 17, 0xa679438e);
      b = FF(b, c, d, a, wordArray[k + 15], 22, 0x49b40821);

      a = GG(a, b, c, d, wordArray[k + 1], 5, 0xf61e2562);
      d = GG(d, a, b, c, wordArray[k + 6], 9, 0xc040b340);
      c = GG(c, d, a, b, wordArray[k + 11], 14, 0x265e5a51);
      b = GG(b, c, d, a, wordArray[k + 0], 20, 0xe9b6c7aa);
      a = GG(a, b, c, d, wordArray[k + 5], 5, 0xd62f105d);
      d = GG(d, a, b, c, wordArray[k + 10], 9, 0x2441453);
      c = GG(c, d, a, b, wordArray[k + 15], 14, 0xd8a1e681);
      b = GG(b, c, d, a, wordArray[k + 4], 20, 0xe7d3fbc8);
      a = GG(a, b, c, d, wordArray[k + 9], 5, 0x21e1cde6);
      d = GG(d, a, b, c, wordArray[k + 14], 9, 0xc33707d6);
      c = GG(c, d, a, b, wordArray[k + 3], 14, 0xf4d50d87);
      b = GG(b, c, d, a, wordArray[k + 8], 20, 0x455a14ed);
      a = GG(a, b, c, d, wordArray[k + 13], 5, 0xa9e3e905);
      d = GG(d, a, b, c, wordArray[k + 2], 9, 0xfcefa3f8);
      c = GG(c, d, a, b, wordArray[k + 7], 14, 0x676f02d9);
      b = GG(b, c, d, a, wordArray[k + 12], 20, 0x8d2a4c8a);

      a = HH(a, b, c, d, wordArray[k + 5], 4, 0xfffa3942);
      d = HH(d, a, b, c, wordArray[k + 8], 11, 0x8771f681);
      c = HH(c, d, a, b, wordArray[k + 11], 16, 0x6d9d6122);
      b = HH(b, c, d, a, wordArray[k + 14], 23, 0xfde5380c);
      a = HH(a, b, c, d, wordArray[k + 1], 4, 0xa4beea44);
      d = HH(d, a, b, c, wordArray[k + 4], 11, 0x4bdecfa9);
      c = HH(c, d, a, b, wordArray[k + 7], 16, 0xf6bb4b60);
      b = HH(b, c, d, a, wordArray[k + 10], 23, 0xbebfbc70);
      a = HH(a, b, c, d, wordArray[k + 13], 4, 0x289b7ec6);
      d = HH(d, a, b, c, wordArray[k + 0], 11, 0xeaa127fa);
      c = HH(c, d, a, b, wordArray[k + 3], 16, 0xd4ef3085);
      b = HH(b, c, d, a, wordArray[k + 6], 23, 0x4881d05);
      a = HH(a, b, c, d, wordArray[k + 9], 4, 0xd9d4d039);
      d = HH(d, a, b, c, wordArray[k + 12], 11, 0xe6db99e5);
      c = HH(c, d, a, b, wordArray[k + 15], 16, 0x1fa27cf8);
      b = HH(b, c, d, a, wordArray[k + 2], 23, 0xc4ac5665);

      a = II(a, b, c, d, wordArray[k + 0], 6, 0xf4292244);
      d = II(d, a, b, c, wordArray[k + 7], 10, 0x432aff97);
      c = II(c, d, a, b, wordArray[k + 14], 15, 0xab9423a7);
      b = II(b, c, d, a, wordArray[k + 5], 21, 0xfc93a039);
      a = II(a, b, c, d, wordArray[k + 12], 6, 0x655b59c3);
      d = II(d, a, b, c, wordArray[k + 3], 10, 0x8f0ccc92);
      c = II(c, d, a, b, wordArray[k + 10], 15, 0xffeff47d);
      b = II(b, c, d, a, wordArray[k + 1], 21, 0x85845dd1);
      a = II(a, b, c, d, wordArray[k + 8], 6, 0x6fa87e4f);
      d = II(d, a, b, c, wordArray[k + 15], 10, 0xfe2ce6e0);
      c = II(c, d, a, b, wordArray[k + 6], 15, 0xa3014314);
      b = II(b, c, d, a, wordArray[k + 13], 21, 0x4e0811a1);
      a = II(a, b, c, d, wordArray[k + 4], 6, 0xf7537e82);
      d = II(d, a, b, c, wordArray[k + 11], 10, 0xbd3af235);
      c = II(c, d, a, b, wordArray[k + 2], 15, 0x2ad7d2bb);
      b = II(b, c, d, a, wordArray[k + 9], 21, 0xeb86d391);

      a = addUnsigned(a, AA);
      b = addUnsigned(b, BB);
      c = addUnsigned(c, CC);
      d = addUnsigned(d, DD);
    }

    const toHex = (n: number) => {
      let s = "";
      for (let j = 0; j <= 3; j++) {
        s +=
          ((n >> (j * 8 + 4)) & 0x0f).toString(16) +
          ((n >> (j * 8)) & 0x0f).toString(16);
      }
      return s;
    };

    return toHex(a) + toHex(b) + toHex(c) + toHex(d);
  };

  const copyToClipboard = (algo: HashAlgorithm) => {
    navigator.clipboard.writeText(hashes[algo]);
    setCopiedAlgo(algo);
    setTimeout(() => setCopiedAlgo(null), 2000);
  };

  const algorithmInfo = {
    md5: {
      name: "MD5",
      bits: 128,
      description:
        "Fast but cryptographically broken. Use for non-security purposes only.",
    },
    sha1: {
      name: "SHA-1",
      bits: 160,
      description:
        "Deprecated for security. Use SHA-256 or higher for new applications.",
    },
    sha256: {
      name: "SHA-256",
      bits: 256,
      description:
        "Industry standard for secure hashing. Part of SHA-2 family.",
    },
    sha512: {
      name: "SHA-512",
      bits: 512,
      description:
        "Strongest SHA-2 variant. Recommended for high-security applications.",
    },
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
            <Hash className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Hash Generator</h1>
          </div>
          <p className="text-white/60 text-lg">
            Generate cryptographic hashes using MD5, SHA-1, SHA-256, and SHA-512
            algorithms.
          </p>
        </div>

        {/* Generator */}
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Input */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            <label className="block text-sm font-medium text-white/80 mb-2">
              Input Text
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter text to hash..."
              className="w-full h-40 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none font-mono text-sm"
            />
          </div>

          {/* Results */}
          {input && (
            <div className="space-y-3">
              {(
                Object.entries(algorithmInfo) as [
                  HashAlgorithm,
                  typeof algorithmInfo.md5
                ][]
              ).map(([algo, info]) => (
                <div
                  key={algo}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{info.name}</h3>
                      <p className="text-sm text-white/60">
                        {info.bits} bits - {info.description}
                      </p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(algo)}
                      disabled={!hashes[algo] || isLoading}
                      className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {copiedAlgo === algo ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                    {isLoading ? (
                      <div className="text-white/40 font-mono text-sm">
                        Generating...
                      </div>
                    ) : (
                      <code className="text-white/90 font-mono text-sm break-all">
                        {hashes[algo] || "Enter text to generate hash"}
                      </code>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              About Hash Functions
            </h3>
            <div className="space-y-3">
              <p>
                Hash functions are one-way cryptographic algorithms that convert
                input data into a fixed-size string of characters. The same
                input always produces the same hash, but it's computationally
                infeasible to reverse the process.
              </p>
              <p>
                <strong className="text-white/80">Common uses:</strong> Password
                storage, data integrity verification, digital signatures,
                checksums, and blockchain technology.
              </p>
              <p>
                <strong className="text-white/80">Security note:</strong> MD5
                and SHA-1 are no longer considered secure for cryptographic
                purposes. Use SHA-256 or SHA-512 for security-critical
                applications.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
