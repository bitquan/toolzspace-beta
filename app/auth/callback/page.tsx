"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get("code");
      const next = searchParams.get("next") || "/";

      if (code) {
        console.log("🔑 Processing auth callback...");

        // The session is automatically handled by the Supabase client
        // Just wait a moment for it to process
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Check if we have a session
        const {
          data: { session },
        } = await supabase.auth.getSession();

        console.log("✅ Session check:", {
          hasSession: !!session,
          email: session?.user?.email,
        });

        if (session) {
          // Redirect to the next page
          router.push(next);
          router.refresh();
        } else {
          console.error("❌ No session after callback");
          router.push("/auth/signin");
        }
      } else {
        router.push("/");
      }
    };

    handleCallback();
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
        <p className="text-white/60">Signing you in...</p>
      </div>
    </div>
  );
}
