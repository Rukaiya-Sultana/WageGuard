import { z } from "zod";
import { auditInputSchema } from "./validation";

export const auditRecordSchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  input: auditInputSchema,
});

export type AuditRecord = z.infer<typeof auditRecordSchema>;
