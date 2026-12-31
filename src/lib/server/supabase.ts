import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function supabaseSettings() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key?.startsWith("sb_publishable_")) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || (parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname))) return { url, key };
  } catch { /* Invalid operator configuration. */ }
  return null;
}

export const boundedFetch: typeof fetch = (input, init) => fetch(input, {
  ...init, cache: "no-store",
  signal: init?.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000),
});

export async function serverSupabase() {
  const settings = supabaseSettings();
  if (!settings) return null;
  const jar = await cookies();
  return createServerClient(settings.url, settings.key, {
    global: { fetch: boundedFetch },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: values => {
        try {
          for (const { name, value, options } of values) jar.set(name, value, { ...options, httpOnly: true, secure: process.env.NODE_ENV === "production" });
        } catch { /* The account Proxy refreshes cookies before rendering. */ }
      },
    },
  });
}
