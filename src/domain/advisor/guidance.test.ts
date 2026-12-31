import { describe, expect, it } from "vitest";
import { advisorRequest, selectGuidance } from "./guidance";

describe("local advisor", () => {
  it("selects checked overtime content for questions in either language", () => {
    for (const text of ["How is overtime paid?", "ওভারটাইমের টাকা", "ওভারটাইম কত?"]) {
      const selected = selectGuidance(text);
      expect(selected?.id).toBe("overtime");
      expect(selected?.sources[0].href).toContain("bdlaws.minlaw.gov.bd");
    }
  });
  it("does not invent a source for an unrecognized topic", () => {
    expect(selectGuidance("What is the exchange rate?")).toBeUndefined();
    expect(selectGuidance("", undefined, "completeness")?.id).toBe("records");
  });
  it("rejects missing consent, oversized inputs and extra document fields", () => {
    const input = { question: "Explain this", language: "en", consent: true };
    expect(advisorRequest.safeParse(input).success).toBe(true);
    expect(advisorRequest.safeParse({ ...input, consent: false }).success).toBe(false);
    expect(advisorRequest.safeParse({ ...input, question: "x".repeat(601) }).success).toBe(false);
    expect(advisorRequest.safeParse({ ...input, rawOCR: "private" }).success).toBe(false);
  });
});
