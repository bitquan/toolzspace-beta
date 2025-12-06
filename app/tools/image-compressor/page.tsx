"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import {
  ArrowLeft,
  Upload,
  Download,
  Image as ImageIcon,
  X,
} from "lucide-react";
import imageCompression from "browser-image-compression";

interface CompressedImage {
  original: File;
  compressed: Blob;
  originalSize: number;
  compressedSize: number;
  preview: string;
}

export default function ImageCompressorPage() {
  const [images, setImages] = useState<CompressedImage[]>([]);
  const [quality, setQuality] = useState(80);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [maxHeight, setMaxHeight] = useState(1080);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsCompressing(true);

    try {
      const compressedImages: CompressedImage[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        if (!file.type.startsWith("image/")) {
          continue;
        }

        const options = {
          maxSizeMB: 1,
          maxWidthOrHeight: Math.max(maxWidth, maxHeight),
          useWebWorker: true,
          quality: quality / 100,
        };

        try {
          const compressedBlob = await imageCompression(file, options);
          const preview = URL.createObjectURL(compressedBlob);

          compressedImages.push({
            original: file,
            compressed: compressedBlob,
            originalSize: file.size,
            compressedSize: compressedBlob.size,
            preview,
          });
        } catch (error) {
          console.error("Error compressing image:", file.name, error);
        }
      }

      setImages((prev) => [...prev, ...compressedImages]);
    } catch (error) {
      console.error("Error processing images:", error);
    } finally {
      setIsCompressing(false);
      // Reset file input
      e.target.value = "";
    }
  };

  const downloadImage = (image: CompressedImage) => {
    const url = URL.createObjectURL(image.compressed);
    const a = document.createElement("a");
    a.href = url;
    a.download = `compressed_${image.original.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAll = () => {
    images.forEach((image) => {
      downloadImage(image);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const clearAll = () => {
    images.forEach((image) => URL.revokeObjectURL(image.preview));
    setImages([]);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const calculateSavings = (original: number, compressed: number) => {
    const savings = ((original - compressed) / original) * 100;
    return Math.round(savings);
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
            <ImageIcon className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Image Compressor</h1>
          </div>
          <p className="text-white/60 text-lg">
            Compress images to reduce file size while maintaining quality.
          </p>
        </div>

        {/* Compressor */}
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Settings */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Quality */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-white/80">
                    Quality
                  </label>
                  <span className="text-lg font-semibold text-purple-400">
                    {quality}%
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(parseInt(e.target.value))}
                  className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <div className="flex justify-between text-xs text-white/40 mt-1">
                  <span>Low</span>
                  <span>High</span>
                </div>
              </div>

              {/* Max Width */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Max Width (px)
                </label>
                <input
                  type="number"
                  min="100"
                  max="4096"
                  value={maxWidth}
                  onChange={(e) =>
                    setMaxWidth(
                      Math.max(
                        100,
                        Math.min(4096, parseInt(e.target.value) || 1920)
                      )
                    )
                  }
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>

              {/* Max Height */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Max Height (px)
                </label>
                <input
                  type="number"
                  min="100"
                  max="4096"
                  value={maxHeight}
                  onChange={(e) =>
                    setMaxHeight(
                      Math.max(
                        100,
                        Math.min(4096, parseInt(e.target.value) || 1080)
                      )
                    )
                  }
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>
            </div>

            {/* Upload Button */}
            <label className="block">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={isCompressing}
              />
              <div className="w-full px-6 py-12 border-2 border-dashed border-white/20 rounded-xl hover:border-purple-500/50 transition-all cursor-pointer bg-white/5 hover:bg-white/10">
                <div className="flex flex-col items-center gap-3">
                  <Upload className="w-12 h-12 text-purple-400" />
                  <div className="text-center">
                    <p className="text-lg font-semibold text-white">
                      {isCompressing ? "Compressing..." : "Upload Images"}
                    </p>
                    <p className="text-sm text-white/60 mt-1">
                      Click to browse or drag and drop images here
                    </p>
                  </div>
                </div>
              </div>
            </label>
          </div>

          {/* Results */}
          {images.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Compressed Images ({images.length})
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={downloadAll}
                    className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Download All
                  </button>
                  <button
                    onClick={clearAll}
                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all flex items-center gap-2 text-sm"
                  >
                    <X className="w-4 h-4" />
                    Clear All
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden"
                  >
                    {/* Preview */}
                    <div className="aspect-video bg-white/5 relative">
                      <img
                        src={image.preview}
                        alt={image.original.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-500 rounded-lg transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Info */}
                    <div className="p-4 space-y-3">
                      <p
                        className="text-sm font-medium truncate"
                        title={image.original.name}
                      >
                        {image.original.name}
                      </p>

                      <div className="space-y-1.5 text-xs text-white/60">
                        <div className="flex justify-between">
                          <span>Original:</span>
                          <span className="text-white/80">
                            {formatBytes(image.originalSize)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Compressed:</span>
                          <span className="text-white/80">
                            {formatBytes(image.compressedSize)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Saved:</span>
                          <span className="text-green-400 font-semibold">
                            {calculateSavings(
                              image.originalSize,
                              image.compressedSize
                            )}
                            %
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => downloadImage(image)}
                        className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center justify-center gap-2 text-sm"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Info */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
            <h3 className="text-base font-semibold text-white/80">
              How It Works
            </h3>
            <div className="space-y-3">
              <p>
                This tool compresses images using advanced algorithms that
                reduce file size while preserving visual quality. All processing
                happens in your browser - no files are uploaded to any server.
              </p>
              <p>
                <strong className="text-white/80">Quality:</strong> Lower
                quality = smaller files but more visible compression artifacts.
                80% is a good balance for most use cases.
              </p>
              <p>
                <strong className="text-white/80">Dimensions:</strong> Images
                larger than the specified dimensions will be resized
                proportionally. Smaller images won&apos;t be upscaled.
              </p>
              <p>
                <strong className="text-white/80">Supported formats:</strong>{" "}
                JPEG, PNG, WebP, GIF, and most common image formats.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
