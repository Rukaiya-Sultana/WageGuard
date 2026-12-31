import { accountRequest } from "@/domain/account/contracts";
import { serverSupabase } from "@/lib/server/supabase";
import { fromSameOrigin, limitedJson, privateJson } from "@/lib/server/http";

export async function POST(request: Request) {
  if (!fromSameOrigin(request)) return privateJson({ error: "Request blocked." }, 403);
  const input = accountRequest.safeParse(await limitedJson(request, 2048));
  if (!input.success) return privateJson({ error: "Check your email and password." }, 400);
  const client = await serverSupabase();
  if (!client) return privateJson({ error: "Accounts are unavailable on this deployment." }, 503);
  try {
    if (input.data.kind === "logout") {
      const { error } = await client.auth.signOut({ scope: "local" });
      return error && error.code !== "session_not_found" ? privateJson({ error: "Could not sign out. Try again." }, 503) : privateJson({ ok: true });
    }
    const { kind, email, password } = input.data;
    if (kind === "login") {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (!error) return privateJson({ ok: true });
      return privateJson({ error: "Sign-in failed. Check your credentials and email confirmation." }, 400);
    }
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) return privateJson({ error: "Could not register. Check your email or try again later." }, 400);
    return privateJson({ ok: Boolean(data.session), confirmEmail: !data.session });
  } catch {
    return privateJson({ error: "Accounts are temporarily unavailable." }, 503);
  }
}
