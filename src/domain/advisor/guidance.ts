import { z } from "zod";
import { rightsTopics } from "../../content/rights";
import type { AuditResult } from "../audit/engine";

const topics = ["wages", "overtime", "deductions", "records", "workplace", "assistance"] as const;
const categories = ["compensation", "overtime", "deductions", "completeness", "recurrence"] as const;
type TopicId = typeof topics[number];
type Category = typeof categories[number];
const fromFinding: Record<Category, TopicId> = {
  compensation: "wages", overtime: "overtime", deductions: "deductions", completeness: "records", recurrence: "records",
};

const amount = z.number().min(-75_000_000_000).max(75_000_000_000).multipleOf(0.01);
export const advisorRequest = z.strictObject({
  question: z.string().trim().min(3).max(600),
  language: z.enum(["en", "bn"]),
  topic: z.enum(topics).optional(),
  consent: z.literal(true),
  audit: z.strictObject({
    category: z.enum(categories),
    expected: amount.min(0),
    actual: amount.min(0),
    findingDifference: amount.nullable(),
  }).optional(),
});

export function selectGuidance(question: string, preferred?: TopicId, category?: Category) {
  const byId = (id: TopicId) => rightsTopics.find(topic => topic.id === id);
  if (preferred) return byId(preferred);
  if (category) return byId(fromFinding[category]);
  const normalized = question.normalize("NFC").toLowerCase();
  const words = new Set(normalized.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean));
  if (words.has("overtime") || normalized.includes("ওভারটাইম") || normalized.includes("অধিকাল")) return byId("overtime");
  if (["deduction", "deductions", "কর্তন", "জরিমানা"].some(word => words.has(word))) return byId("deductions");
  if (["dife", "complaint", "সহায়তা", "অভিযোগ"].some(word => words.has(word))) return byId("assistance");
  if (["epz", "workplace", "ইপিজেড", "কর্মক্ষেত্র"].some(word => words.has(word))) return byId("workplace");
  if (["record", "records", "payslip", "timesheet", "স্লিপ", "রসিদ", "নথি"].some(word => words.has(word))) return byId("records");
  if (["wage", "wages", "salary", "pay", "মজুরি", "বেতন"].some(word => words.has(word))) return byId("wages");
  return undefined;
}

export function advisorAudit(result: AuditResult, category: Category) {
  const finding = result.findings.find(item => item.category === category);
  if (!finding) return undefined;
  return { category, expected: result.expected, actual: result.input.actual, findingDifference: finding.difference };
}
