import { describe, expect, it } from "vitest";
import { MAX_FILE_BYTES, validatePayslipFile } from "./file-validation";

function png(width = 100, height = 100) {
  const bytes = new Uint8Array(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

describe("payslip file validation", () => {
  it("accepts PNG and JPEG headers with compatible file metadata", async () => {
    expect(await validatePayslipFile(new File([png()], "example.PNG", { type: "image/png" }))).toBeUndefined();
    const jpeg = Uint8Array.from([255, 216, 255, 192, 0, 8, 8, 0, 100, 0, 100, 0]);
    expect(await validatePayslipFile(new File([jpeg], "example.jpeg"))).toBeUndefined();
  });
  it("rejects PDF, zero byte, forged signature, MIME mismatch, and non-image extensions", async () => {
    for (const file of [
      new File(["%PDF"], "example.pdf", { type: "application/pdf" }),
      new File([], "empty.png", { type: "image/png" }),
      new File(["not an image"], "forged.jpg", { type: "image/jpeg" }),
      new File([png()], "wrong.png", { type: "image/gif" }),
      new File([png()], "wrong.constructor"),
    ]) expect(await validatePayslipFile(file)).toBeTypeOf("string");
  });
  it("rejects truncated headers, oversized bytes and excessive decoded dimensions", async () => {
    const tooManyBytes = new File([new Uint8Array(MAX_FILE_BYTES + 1)], "big.png", { type: "image/png" });
    expect(await validatePayslipFile(tooManyBytes)).toMatch(/8 MB/);
    expect(await validatePayslipFile(new File([png(8000, 8000)], "big.png"))).toMatch(/megapixels/);
    expect(await validatePayslipFile(new File([png().slice(0, 8)], "truncated.png"))).toMatch(/incomplete/);
  });
});
