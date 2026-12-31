import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { boundedFetch, supabaseSettings } from "@/lib/server/supabase";

export async function proxy(request: NextRequest) {
  const settings = supabaseSettings();
  let response = NextResponse.next({ request });
  response.headers.set("Cache-Control", "private, no-store");
  if (!settings) return response;
  const client = createServerClient(settings.url, settings.key, {
    global: { fetch: boundedFetch },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: values => {
        for (const { name, value } of values) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        response.headers.set("Cache-Control", "private, no-store");
        for (const { name, value, options } of values) response.cookies.set(name, value, { ...options, httpOnly: true, secure: process.env.NODE_ENV === "production" });
      },
    },
  });
  try { await client.auth.getClaims(); } catch { /* The account page handles unavailability. */ }
  return response;
}

export const config = { matcher: ["/account"] };
