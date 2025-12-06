import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Development bypass
const DEV_AUTH_ENABLED = process.env.NEXT_PUBLIC_DEV_AUTH === "true";

export default async function middleware(request: NextRequest) {
  const res = NextResponse.next();

  // Check if Supabase credentials are configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    supabaseUrl === "your_supabase_project_url"
  ) {
    // Supabase not configured yet - allow access but show warning in dev
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "⚠️  Supabase not configured. Please update .env.local with your credentials."
      );
    }
    return res;
  }

  // Development mode bypass
  if (DEV_AUTH_ENABLED && process.env.NODE_ENV === "development") {
    console.log("🔓 DEV_AUTH enabled - bypassing authentication");
    return res;
  }

  // Create a Supabase client with the request cookies
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      flowType: "pkce",
    },
    global: {
      headers: {
        cookie: request.cookies.toString(),
      },
    },
  });

  // Get the session from the access token cookie
  const accessToken = request.cookies.get("sb-access-token")?.value;

  let session = null;
  if (accessToken) {
    const { data } = await supabase.auth.getUser(accessToken);
    if (data.user) {
      session = { user: data.user };
    }
  }

  // Protected routes that require authentication
  const protectedPaths = ["/studios"];
  const isProtectedPath = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  // If accessing protected route without auth, redirect to sign in
  if (isProtectedPath && !session) {
    const redirectUrl = new URL("/auth/signin", request.url);
    redirectUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  // If authenticated and trying to access auth pages, redirect to home
  if (session && request.nextUrl.pathname.startsWith("/auth/sign")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return res;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
