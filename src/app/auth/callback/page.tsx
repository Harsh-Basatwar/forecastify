"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

/**
 * Landing page for Supabase e-mail links (sign-up confirmation, magic link,
 * password recovery). Runs in the browser so the session is stored where the
 * app reads it. Handles both link styles Supabase can send:
 *   ?code=...           (PKCE)
 *   #access_token=...   (implicit; picked up automatically by supabase-js)
 */
function CallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [message, setMessage] = useState("Confirming your account…");

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const errorDescription = params.get("error_description");
      if (errorDescription) {
        setMessage(errorDescription);
        setTimeout(() => router.replace("/auth/login"), 2500);
        return;
      }

      const code = params.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) console.warn("Code exchange failed:", error.message);
      }

      // Give supabase-js a moment to read a #access_token fragment, if any.
      for (let i = 0; i < 10 && !cancelled; i++) {
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          router.replace("/dashboard");
          return;
        }
        await new Promise((r) => setTimeout(r, 300));
      }
      if (!cancelled) {
        setMessage("Your email is confirmed. Please sign in.");
        setTimeout(() => router.replace("/auth/login"), 1500);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [params, router]);

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-background px-6" role="status" aria-live="polite">
      <p className="text-sm text-muted-foreground text-center">{message}</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={null}>
      <CallbackInner />
    </Suspense>
  );
}
