import { z } from "zod";
import { auditInputSchema } from "./validation";
import { actionIds } from "./actions";

export const auditRecordSchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  input: auditInputSchema,
  completedActions: z.array(z.enum(actionIds)).optional(),
});

export type AuditRecord = z.infer<typeof auditRecordSchema>;
