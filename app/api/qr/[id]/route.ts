import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    // Use service role key if available, otherwise anon key (for dev/testing)
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY !== "your_supabase_service_role_key"
        ? process.env.SUPABASE_SERVICE_ROLE_KEY
        : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      supabaseKey!
    );

    // Get the QR code
    const { data: qrCode, error: qrError } = await supabase
      .from("qr_codes")
      .select("destination_url, is_active")
      .eq("id", id)
      .single();

    if (qrError || !qrCode) {
      return NextResponse.json({ error: "QR code not found" }, { status: 404 });
    }

    if (!qrCode.is_active) {
      return NextResponse.json(
        { error: "QR code is inactive" },
        { status: 403 }
      );
    }

    if (!qrCode.destination_url) {
      return NextResponse.json(
        { error: "No destination URL configured" },
        { status: 400 }
      );
    }

    // Extract scan metadata
    const userAgent = request.headers.get("user-agent") || "";
    const ip =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "";
    const referrer = request.headers.get("referer") || "";

    // Parse device info from user agent
    const isMobile = /mobile|android|iphone|ipad|ipod/i.test(userAgent);
    const isTablet = /tablet|ipad/i.test(userAgent);
    let deviceType = "desktop";
    if (isMobile && !isTablet) deviceType = "mobile";
    if (isTablet) deviceType = "tablet";

    // Parse browser
    let browser = "unknown";
    if (userAgent.includes("Chrome")) browser = "Chrome";
    else if (userAgent.includes("Safari")) browser = "Safari";
    else if (userAgent.includes("Firefox")) browser = "Firefox";
    else if (userAgent.includes("Edge")) browser = "Edge";

    // Log the scan
    await supabase.from("qr_scans").insert({
      qr_code_id: id,
      ip_address: ip.split(",")[0].trim(), // First IP if multiple
      user_agent: userAgent,
      device_type: deviceType,
      browser: browser,
      referrer: referrer,
    });

    // Redirect to the actual destination
    return NextResponse.redirect(qrCode.destination_url, { status: 302 });
  } catch (error) {
    console.error("Error tracking QR scan:", error);
    // Even if tracking fails, still redirect
    return NextResponse.redirect("https://toolzspace.com", { status: 302 });
  }
}
