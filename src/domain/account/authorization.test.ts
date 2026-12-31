import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { auditOperation } from "./contracts";
import { fromSameOrigin, limitedJson } from "../../lib/server/http";

const owner = "a0000000-0000-4000-8000-000000000001";
const other = "a0000000-0000-4000-8000-000000000002";
const record = "b0000000-0000-4000-8000-000000000001";
const audit = JSON.stringify({ period: "2026-06", regular: 1000, overtimeHours: 0, overtimeRate: 0, allowances: 0, deductions: 0, actual: 1000 });

describe("account boundaries", () => {
  it("requires the exact origin and bounds streamed JSON", async () => {
    const request = (origin: string, body = '{"safe":true}') => new Request("https://app.example/api/audits", {
      method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body,
    });
    expect(fromSameOrigin(request("https://app.example"))).toBe(true);
    expect(fromSameOrigin(request("https://other.example"))).toBe(false);
    expect(fromSameOrigin(new Request("http://localhost:3017/api/audits", {
      headers: { Host: "127.0.0.1:3017", Origin: "http://127.0.0.1:3017" },
    }))).toBe(true);
    expect(await limitedJson(request("https://app.example"), 5)).toBeNull();
    expect(await limitedJson(request("https://app.example"), 50)).toEqual({ safe: true });
    expect(auditOperation.safeParse({ kind: "delete", id: record, user_id: other }).success).toBe(false);
    expect(auditOperation.safeParse({ kind: "import", records: [], confirmed: false }).success).toBe(false);
  });

  it("runs the migration in PostgreSQL and denies other owners and guests", { timeout: 25000 }, async () => {
    const db = new PGlite();
    try {
      await db.exec(`
        create role anon;
        create role authenticated;
        create schema auth;
        create table auth.users(id uuid primary key);
        insert into auth.users values ('${owner}'), ('${other}');
        create function auth.uid() returns uuid language sql stable as
          $$select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid$$;
        grant usage on schema auth to authenticated;
      `);
      const migration = await readFile(new URL("../../../supabase/migrations/20261231000100_worker_accounts.sql", import.meta.url), "utf8");
      await db.exec(migration);
      await db.exec(`set role authenticated; set request.jwt.claim.sub = '${owner}'`);
      await db.query("insert into public.worker_audits (id, created_at, input) values ($1, now(), $2)", [record, audit]);
      const action = "select public.set_worker_action($1, 'preserve', true) as changed";
      expect((await db.query(action, [record])).rows).toEqual([{ changed: true }]);
      expect((await db.query("select completed_actions from public.worker_audits")).rows).toEqual([{ completed_actions: ["preserve"] }]);
      await db.exec(`set request.jwt.claim.sub = '${other}'`);
      expect((await db.query("select id from public.worker_audits")).rows).toEqual([]);
      expect((await db.query("delete from public.worker_audits where id = $1 returning id", [record])).rows).toEqual([]);
      expect((await db.query("update public.worker_audits set completed_actions = '{}' returning id")).rows).toEqual([]);
      expect((await db.query(action, [record])).rows).toEqual([{ changed: false }]);
      await expect(db.query("insert into public.worker_audits (user_id,id,created_at,input) values ($1,$2,now(),$3)", [owner, record, audit])).rejects.toThrow(/row-level security/i);
      await db.exec("begin");
      const quota = [];
      for (let index = 0; index < 5; index += 1) {
        quota.push((await db.query("select public.consume_advisor_quota() as allowed")).rows[0]);
      }
      expect(quota).toEqual([true, true, true, true, false].map(allowed => ({ allowed })));
      await db.exec("rollback; reset role; set role anon");
      await expect(db.query("select * from public.worker_audits")).rejects.toThrow(/permission denied/i);
      await expect(db.query("select public.consume_advisor_quota()")).rejects.toThrow(/permission denied/i);
    } finally { await db.close(); }
  });
});
