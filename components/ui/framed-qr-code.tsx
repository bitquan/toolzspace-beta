"use client";

import { CustomQRCode } from "./custom-qr-code";

type FrameStyle = "none" | "square" | "rounded" | "dots" | "inspire";

interface FramedQRCodeProps {
  value: string;
  size?: number;
  level?: "L" | "M" | "Q" | "H";
  fgColor?: string;
  bgColor?: string;
  dotStyle?: "square" | "rounded" | "dots" | "rounded-dots";
  cornerStyle?: "square" | "rounded" | "extra-rounded";
  gradientType?: "none" | "linear" | "radial";
  gradientColor1?: string;
  gradientColor2?: string;
  gradientRotation?: number;
  logoUrl?: string | null;
  frameStyle?: FrameStyle;
  frameColor?: string;
  frameText?: string;
  frameTextColor?: string;
}

export function FramedQRCode({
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
  frameStyle = "none",
  frameColor = "#000000",
  frameText = "",
  frameTextColor = "#000000",
}: FramedQRCodeProps) {
  if (frameStyle === "none") {
    // No frame, render QR code directly
    return (
      <CustomQRCode
        value={value}
        size={size}
        level={level}
        fgColor={fgColor}
        bgColor={bgColor}
        dotStyle={dotStyle}
        cornerStyle={cornerStyle}
        gradientType={gradientType}
        gradientColor1={gradientColor1}
        gradientColor2={gradientColor2}
        gradientRotation={gradientRotation}
        logoUrl={logoUrl}
      />
    );
  }

  // Calculate frame dimensions
  const frameWidth = size + 40; // 20px padding on each side
  const frameTextHeight = frameText ? 30 : 0;
  const totalHeight = frameWidth + frameTextHeight;

  // Frame styles
  const getFrameBorderStyle = () => {
    switch (frameStyle) {
      case "square":
        return "8px";
      case "rounded":
        return "20px";
      case "dots":
        return "8px";
      case "inspire":
        return "16px";
      default:
        return "8px";
    }
  };

  const getFrameBorder = () => {
    if (frameStyle === "dots") {
      return `4px dashed ${frameColor}`;
    }
    return `4px solid ${frameColor}`;
  };

  return (
    <div
      style={{
        width: frameWidth,
        height: totalHeight,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        backgroundColor: bgColor,
        border: getFrameBorder(),
        borderRadius: getFrameBorderStyle(),
        boxSizing: "border-box",
      }}
    >
      <CustomQRCode
        value={value}
        size={size}
        level={level}
        fgColor={fgColor}
        bgColor={bgColor}
        dotStyle={dotStyle}
        cornerStyle={cornerStyle}
        gradientType={gradientType}
        gradientColor1={gradientColor1}
        gradientColor2={gradientColor2}
        gradientRotation={gradientRotation}
        logoUrl={logoUrl}
      />
      {frameText && (
        <div
          style={{
            marginTop: "12px",
            fontSize: "14px",
            fontWeight: "600",
            color: frameTextColor,
            textAlign: "center",
            letterSpacing: "0.05em",
            textTransform: frameStyle === "inspire" ? "uppercase" : "none",
          }}
        >
          {frameText || (frameStyle === "inspire" ? "SCAN ME" : "")}
        </div>
      )}
    </div>
  );
}
