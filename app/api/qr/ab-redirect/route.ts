import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

// Handle A/B test redirect with traffic splitting
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const qrId = searchParams.get("id");

    if (!qrId) {
      return NextResponse.json(
        { error: "Missing QR code ID" },
        { status: 400 }
      );
    }

    const supabase = await createServerClient();

    // Fetch QR code data
    const { data: qrCode, error } = await supabase
      .from("qr_codes")
      .select("*")
      .eq("id", qrId)
      .single();

    if (error || !qrCode) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    // Check if QR is active
    if (!qrCode.is_active) {
      return NextResponse.json(
        { error: "QR code is inactive" },
        { status: 403 }
      );
    }

    // Check expiration
    if (qrCode.expires_at && new Date(qrCode.expires_at) <= new Date()) {
      if (qrCode.expired_redirect_url) {
        return NextResponse.redirect(qrCode.expired_redirect_url);
      }
      return NextResponse.json(
        { error: "QR code has expired" },
        { status: 410 }
      );
    }

    // Check scan limit
    if (qrCode.scan_limit) {
      // Check if reset is needed
      if (qrCode.scan_limit_reset_schedule && qrCode.last_reset_at) {
        const lastReset = new Date(qrCode.last_reset_at);
        const now = new Date();
        let shouldReset = false;

        if (qrCode.scan_limit_reset_schedule === "daily") {
          // Reset if last reset was on a different day
          shouldReset = lastReset.toDateString() !== now.toDateString();
        } else if (qrCode.scan_limit_reset_schedule === "weekly") {
          // Reset if it's Monday and last reset was last week
          const daysSinceReset = Math.floor(
            (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24)
          );
          shouldReset = now.getDay() === 1 && daysSinceReset >= 7;
        } else if (qrCode.scan_limit_reset_schedule === "monthly") {
          // Reset if it's the 1st and last reset was last month
          shouldReset =
            now.getDate() === 1 &&
            (now.getMonth() !== lastReset.getMonth() ||
              now.getFullYear() !== lastReset.getFullYear());
        }

        if (shouldReset) {
          // Reset scan count
          await supabase
            .from("qr_codes")
            .update({
              scan_count: 0,
              last_reset_at: now.toISOString(),
            })
            .eq("id", qrId);
          qrCode.scan_count = 0;
        }
      }

      // Check if limit reached
      if (qrCode.scan_count >= qrCode.scan_limit) {
        return NextResponse.json(
          { error: "Scan limit reached for this QR code" },
          { status: 429 }
        );
      }
    }

    // If A/B testing not enabled, use regular destination URL
    if (!qrCode.ab_testing_enabled || !qrCode.ab_variants) {
      if (qrCode.destination_url) {
        return NextResponse.redirect(qrCode.destination_url);
      }
      return NextResponse.json(
        { error: "No destination URL configured" },
        { status: 400 }
      );
    }

    // A/B Testing: Select variant based on traffic percentage
    const variants = qrCode.ab_variants;
    const random = Math.random() * 100;
    let cumulative = 0;
    let selectedVariant = variants[0]; // Default to first variant

    for (const variant of variants) {
      cumulative += variant.traffic_percentage;
      if (random <= cumulative) {
        selectedVariant = variant;
        break;
      }
    }

    // Update variant scan count
    const updatedVariants = variants.map((v: any) =>
      v.id === selectedVariant.id ? { ...v, scan_count: v.scan_count + 1 } : v
    );

    await supabase
      .from("qr_codes")
      .update({ ab_variants: updatedVariants })
      .eq("id", qrId);

    // Log scan with variant info
    const userAgent = request.headers.get("user-agent") || "unknown";
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor ? forwardedFor.split(",")[0] : "unknown";

    await supabase.from("qr_scans").insert({
      qr_code_id: qrId,
      scanned_at: new Date().toISOString(),
      user_agent: userAgent,
      ip_address: ipAddress,
      country: null,
      city: null,
      region: null,
      metadata: {
        ab_variant_id: selectedVariant.id,
        ab_variant_name: selectedVariant.name,
      },
    });

    // Increment total scan count
    await supabase
      .from("qr_codes")
      .update({
        scan_count: qrCode.scan_count + 1,
        last_scanned_at: new Date().toISOString(),
      })
      .eq("id", qrId);

    // Redirect to selected variant URL
    return NextResponse.redirect(selectedVariant.url);
  } catch (error) {
    console.error("A/B redirect error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
