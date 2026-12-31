import { NextResponse } from "next/server";
import { serverSupabase } from "@/lib/server/supabase";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token_hash = url.searchParams.get("token_hash");
  const client = await serverSupabase();
  let verified = false;
  if (client && token_hash && /^[a-z0-9_-]{16,512}$/i.test(token_hash) && url.searchParams.get("type") === "email") {
    try {
      verified = !(await client.auth.verifyOtp({ token_hash, type: "email" })).error;
    } catch { /* Discard unconfirmed sessions. */ }
  }
  return NextResponse.redirect(new URL(verified ? "/account" : "/login?confirmation=invalid", url), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
