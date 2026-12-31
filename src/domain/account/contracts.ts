import { z } from "zod";
import { auditRecordSchema } from "../audit/record";
import { actionIds } from "../audit/actions";

export const accountRequest = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("login"), email: z.email().max(254), password: z.string().min(1).max(128) }),
  z.strictObject({ kind: z.literal("register"), email: z.email().max(254), password: z.string().min(8).max(128) }),
  z.strictObject({ kind: z.literal("logout") }),
]);

export const auditOperation = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("save"), record: auditRecordSchema }),
  z.strictObject({ kind: z.literal("import"), records: auditRecordSchema.array().min(1).max(25), confirmed: z.literal(true) }),
  z.strictObject({ kind: z.literal("delete"), id: z.uuid() }),
  z.strictObject({ kind: z.literal("action"), id: z.uuid(), action: z.enum(actionIds), checked: z.boolean() }),
  z.strictObject({ kind: z.literal("reset") }),
]);
