"use client";

import { useEffect, useRef } from "react";
import QRCodeLib from "qrcode";

type DotStyle = "square" | "rounded" | "dots" | "rounded-dots";
type CornerStyle = "square" | "rounded" | "extra-rounded";
type GradientType = "none" | "linear" | "radial";

interface CustomQRCodeProps {
  value: string;
  size?: number;
  level?: "L" | "M" | "Q" | "H";
  fgColor?: string;
  bgColor?: string;
  dotStyle?: DotStyle;
  cornerStyle?: CornerStyle;
  gradientType?: GradientType;
  gradientColor1?: string;
  gradientColor2?: string;
  gradientRotation?: number;
  logoUrl?: string | null;
}

export function CustomQRCode({
  value,
  size = 300,
  level = "M",
  fgColor = "#000000",
  bgColor = "#FFFFFF",
  dotStyle = "square",
  cornerStyle = "square",
  gradientType = "none",
  gradientColor1,
  gradientColor2,
  gradientRotation = 0,
  logoUrl = null,
}: CustomQRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Generate QR code data
    QRCodeLib.toCanvas(
      canvas,
      value,
      {
        width: size,
        margin: 2,
        errorCorrectionLevel: level,
        color: {
          dark: fgColor,
          light: bgColor,
        },
      },
      async (error) => {
        if (error) {
          console.error("QR Code generation error:", error);
          return;
        }

        // Apply gradients if enabled
        if (gradientType !== "none" && gradientColor1 && gradientColor2) {
          applyGradient(
            ctx,
            canvas,
            gradientType,
            gradientColor1,
            gradientColor2,
            gradientRotation,
            dotStyle,
            cornerStyle
          );
        } else if (dotStyle !== "square" || cornerStyle !== "square") {
          // Apply custom shapes if not default and no gradient
          applyCustomShapes(
            ctx,
            canvas,
            dotStyle,
            cornerStyle,
            fgColor,
            bgColor
          );
        }

        // Add logo if provided - use async/await to ensure proper timing
        if (logoUrl) {
          try {
            await addLogoAsync(ctx, canvas, logoUrl, bgColor);
          } catch (err) {
            console.error("Failed to add logo:", err);
          }
        }
      }
    );
  }, [
    value,
    size,
    level,
    fgColor,
    bgColor,
    dotStyle,
    cornerStyle,
    gradientType,
    gradientColor1,
    gradientColor2,
    gradientRotation,
    logoUrl,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ width: "100%", height: "auto" }}
    />
  );
}

function applyGradient(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  gradientType: GradientType,
  color1: string,
  color2: string,
  rotation: number,
  dotStyle: DotStyle,
  cornerStyle: CornerStyle
) {
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const moduleSize = Math.floor(canvas.width / 45);

  // Clear canvas with white background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Create gradient
  let gradient: CanvasGradient;
  if (gradientType === "linear") {
    const angle = (rotation * Math.PI) / 180;
    const x1 = canvas.width / 2 - (Math.cos(angle) * canvas.width) / 2;
    const y1 = canvas.height / 2 - (Math.sin(angle) * canvas.height) / 2;
    const x2 = canvas.width / 2 + (Math.cos(angle) * canvas.width) / 2;
    const y2 = canvas.height / 2 + (Math.sin(angle) * canvas.height) / 2;
    gradient = ctx.createLinearGradient(x1, y1, x2, y2);
  } else {
    // Radial gradient
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.max(canvas.width, canvas.height) / 2;
    gradient = ctx.createRadialGradient(
      centerX,
      centerY,
      0,
      centerX,
      centerY,
      radius
    );
  }

  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);
  ctx.fillStyle = gradient;

  // Redraw QR modules with gradient
  for (let y = 0; y < canvas.height; y += moduleSize) {
    for (let x = 0; x < canvas.width; x += moduleSize) {
      const centerX = Math.min(
        x + Math.floor(moduleSize / 2),
        canvas.width - 1
      );
      const centerY = Math.min(
        y + Math.floor(moduleSize / 2),
        canvas.height - 1
      );
      const index = (centerY * canvas.width + centerX) * 4;
      const isDark = data[index] < 128;

      if (isDark) {
        drawModule(ctx, x, y, moduleSize, dotStyle, cornerStyle);
      }
    }
  }
}

function applyCustomShapes(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  dotStyle: DotStyle,
  cornerStyle: CornerStyle,
  fgColor: string,
  bgColor: string
) {
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const moduleSize = Math.floor(canvas.width / 45); // Approximate module size

  // Clear canvas
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Redraw with custom shapes
  ctx.fillStyle = fgColor;

  for (let y = 0; y < canvas.height; y += moduleSize) {
    for (let x = 0; x < canvas.width; x += moduleSize) {
      // Sample the center of the module to determine if it should be dark
      const centerX = Math.min(
        x + Math.floor(moduleSize / 2),
        canvas.width - 1
      );
      const centerY = Math.min(
        y + Math.floor(moduleSize / 2),
        canvas.height - 1
      );
      const index = (centerY * canvas.width + centerX) * 4;
      const isDark = data[index] < 128;

      if (isDark) {
        drawModule(ctx, x, y, moduleSize, dotStyle, cornerStyle);
      }
    }
  }
}

function drawModule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  dotStyle: DotStyle,
  cornerStyle: CornerStyle
) {
  const padding = size * 0.1; // 10% padding for dots style
  const effectiveSize = size - padding * 2;

  switch (dotStyle) {
    case "rounded":
      drawRoundedRect(ctx, x, y, size, size, size * 0.3);
      break;
    case "dots":
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, effectiveSize / 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "rounded-dots":
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, effectiveSize / 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "square":
    default:
      ctx.fillRect(x, y, size, size);
      break;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
}

// Async version that waits for image to load
async function addLogoAsync(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  logoUrl: string,
  bgColor: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        // Reduce logo size to 20% to ensure QR code remains scannable
        // With error correction level M (15%), logo should not exceed 15%
        // We use 20% total with padding included
        const logoSize = canvas.width * 0.18;
        const logoX = (canvas.width - logoSize) / 2;
        const logoY = (canvas.height - logoSize) / 2;

        // Draw solid background behind logo to clear QR modules
        ctx.fillStyle = bgColor;
        const padding = logoSize * 0.2;

        // Use rounded rectangle for logo background
        const bgX = logoX - padding;
        const bgY = logoY - padding;
        const bgSize = logoSize + padding * 2;
        const radius = bgSize * 0.15;

        ctx.beginPath();
        ctx.moveTo(bgX + radius, bgY);
        ctx.lineTo(bgX + bgSize - radius, bgY);
        ctx.quadraticCurveTo(bgX + bgSize, bgY, bgX + bgSize, bgY + radius);
        ctx.lineTo(bgX + bgSize, bgY + bgSize - radius);
        ctx.quadraticCurveTo(
          bgX + bgSize,
          bgY + bgSize,
          bgX + bgSize - radius,
          bgY + bgSize
        );
        ctx.lineTo(bgX + radius, bgY + bgSize);
        ctx.quadraticCurveTo(bgX, bgY + bgSize, bgX, bgY + bgSize - radius);
        ctx.lineTo(bgX, bgY + radius);
        ctx.quadraticCurveTo(bgX, bgY, bgX + radius, bgY);
        ctx.closePath();
        ctx.fill();

        // Draw logo
        ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
        resolve();
      } catch (error) {
        console.error("Error drawing logo:", error);
        reject(error);
      }
    };

    img.onerror = () => {
      // Try without CORS
      const img2 = new Image();
      img2.onload = () => {
        try {
          const logoSize = canvas.width * 0.18;
          const logoX = (canvas.width - logoSize) / 2;
          const logoY = (canvas.height - logoSize) / 2;

          ctx.fillStyle = bgColor;
          const padding = logoSize * 0.2;

          const bgX = logoX - padding;
          const bgY = logoY - padding;
          const bgSize = logoSize + padding * 2;
          const radius = bgSize * 0.15;

          ctx.beginPath();
          ctx.moveTo(bgX + radius, bgY);
          ctx.lineTo(bgX + bgSize - radius, bgY);
          ctx.quadraticCurveTo(bgX + bgSize, bgY, bgX + bgSize, bgY + radius);
          ctx.lineTo(bgX + bgSize, bgY + bgSize - radius);
          ctx.quadraticCurveTo(
            bgX + bgSize,
            bgY + bgSize,
            bgX + bgSize - radius,
            bgY + bgSize
          );
          ctx.lineTo(bgX + radius, bgY + bgSize);
          ctx.quadraticCurveTo(bgX, bgY + bgSize, bgX, bgY + bgSize - radius);
          ctx.lineTo(bgX, bgY + radius);
          ctx.quadraticCurveTo(bgX, bgY, bgX + radius, bgY);
          ctx.closePath();
          ctx.fill();

          ctx.drawImage(img2, logoX, logoY, logoSize, logoSize);
          resolve();
        } catch (error) {
          console.error("Error drawing logo (no CORS):", error);
          reject(error);
        }
      };
      img2.onerror = () => {
        console.error("Failed to load logo:", logoUrl);
        reject(new Error("Failed to load logo"));
      };
      img2.src = logoUrl;
    };

    img.src = logoUrl;
  });
}

function addLogo(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  logoUrl: string,
  bgColor: string
) {
  const img = new Image();

  // Try to load with CORS first, fallback to regular load
  img.crossOrigin = "anonymous";

  img.onload = () => {
    try {
      const logoSize = canvas.width * 0.25;
      const logoX = (canvas.width - logoSize) / 2;
      const logoY = (canvas.height - logoSize) / 2;

      // Draw background behind logo with some padding
      ctx.fillStyle = bgColor;
      const padding = logoSize * 0.15;
      ctx.fillRect(
        logoX - padding,
        logoY - padding,
        logoSize + padding * 2,
        logoSize + padding * 2
      );

      // Draw logo
      ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
    } catch (error) {
      console.error("Error drawing logo:", error);
    }
  };

  img.onerror = () => {
    // If CORS fails, try without it
    const img2 = new Image();
    img2.onload = () => {
      try {
        const logoSize = canvas.width * 0.25;
        const logoX = (canvas.width - logoSize) / 2;
        const logoY = (canvas.height - logoSize) / 2;

        ctx.fillStyle = bgColor;
        const padding = logoSize * 0.15;
        ctx.fillRect(
          logoX - padding,
          logoY - padding,
          logoSize + padding * 2,
          logoSize + padding * 2
        );

        ctx.drawImage(img2, logoX, logoY, logoSize, logoSize);
      } catch (error) {
        console.error("Error drawing logo (fallback):", error);
      }
    };
    img2.onerror = () => {
      console.error("Failed to load logo image:", logoUrl);
    };
    img2.src = logoUrl;
  };

  img.src = logoUrl;
}
