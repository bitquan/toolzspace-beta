import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") ?? "/";

  if (code) {
    const cookieStore = await cookies();
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          flowType: "pkce",
        },
        global: {
          headers: {
            cookie: cookieStore.toString(),
          },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.session) {
      // Set the session cookies
      const { session } = data;

      cookieStore.set("sb-access-token", session.access_token, {
        path: "/",
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 1 week
      });

      cookieStore.set("sb-refresh-token", session.refresh_token, {
        path: "/",
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 1 week
      });

      // Create or update user profile
      if (data.user) {
        console.log("Creating profile for user:", data.user.email);

        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .upsert(
            {
              id: data.user.id,
              email: data.user.email,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: "id",
            }
          )
          .select();

        if (profileError) {
          console.error("❌ Error creating/updating profile:", profileError);
        } else {
          console.log("✅ Profile created/updated successfully:", profileData);
        }
      }

      // Redirect to the next page or home
      return NextResponse.redirect(new URL(next, requestUrl.origin));
    }
  }

  // If there's an error or no code, redirect to home
  return NextResponse.redirect(new URL("/", requestUrl.origin));
}
