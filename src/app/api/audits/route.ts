import { auditOperation } from "@/domain/account/contracts";
import { auditRecordSchema, type AuditRecord } from "@/domain/audit/record";
import { fromSameOrigin, limitedJson, privateJson } from "@/lib/server/http";
import { serverSupabase } from "@/lib/server/supabase";

const failed = () => privateJson({ state: "unavailable" }, 503);

function rowFor(record: AuditRecord, userId: string) {
  return {
    user_id: userId,
    id: record.id,
    created_at: record.createdAt,
    input: record.input,
    completed_actions: [...new Set(record.completedActions)],
  };
}

async function viewer() {
  const client = await serverSupabase();
  if (!client) return { state: "disabled" } as const;
  try {
    const { data, error } = await client.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError" && error.status !== 401 && error.status !== 403) {
      return { state: "unavailable" } as const;
    }
    return data.user ? { state: "account", client, user: data.user } as const : { state: "guest" } as const;
  } catch { return { state: "unavailable" } as const; }
}

export async function GET() {
  const context = await viewer();
  if (context.state === "unavailable") return failed();
  if (context.state !== "account") return privateJson({ state: context.state });
  const { client, user } = context;
  try {
    const { data, error } = await client.from("worker_audits").select("id,created_at,input,completed_actions")
      .eq("user_id", user.id).order("created_at", { ascending: false }).order("id").limit(1000);
    if (error) return privateJson({ state: "account", userId: user.id, error: true }, 503);
    const records = auditRecordSchema.array().safeParse(data.map(row => ({
      id: row.id,
      createdAt: new Date(row.created_at).toISOString(),
      input: row.input,
      completedActions: row.completed_actions,
    })));
    return records.success ? privateJson({ state: "account", userId: user.id, records: records.data })
      : privateJson({ state: "account", userId: user.id, error: true }, 503);
  } catch { return privateJson({ state: "account", userId: user.id, error: true }, 503); }
}

export async function POST(request: Request) {
  if (!fromSameOrigin(request)) return privateJson({ error: "Request blocked." }, 403);
  const context = await viewer();
  if (context.state === "unavailable") return failed();
  if (context.state !== "account") return privateJson({ error: "Sign in to access synced audits." }, 401);
  const parsed = auditOperation.safeParse(await limitedJson(request, 70_000));
  if (!parsed.success) return privateJson({ error: "Invalid audit operation." }, 400);
  const input = parsed.data;
  const { client, user } = context;
  if (request.headers.get("x-wageguard-account") !== user.id) return privateJson({ error: "Account changed." }, 409);
  try {
    let error;
    switch (input.kind) {
      case "save":
      case "import": {
        const records = input.kind === "save" ? [input.record] : input.records;
        ({ error } = await client.from("worker_audits").upsert(records.map(record => rowFor(record, user.id)), { onConflict: "user_id,id", ignoreDuplicates: true }));
        break;
      }
      case "action": {
        const updated = await client.rpc("set_worker_action", { audit_id: input.id, action_name: input.action, is_checked: input.checked });
        if (!updated.error && !updated.data) return privateJson({ error: "Audit no longer exists." }, 404);
        error = updated.error;
        break;
      }
      case "delete":
        ({ error } = await client.from("worker_audits").delete().eq("user_id", user.id).eq("id", input.id));
        break;
      case "reset":
        ({ error } = await client.from("worker_audits").delete().eq("user_id", user.id));
        break;
    }
    return error ? failed() : privateJson({ ok: true });
  } catch { return failed(); }
}
