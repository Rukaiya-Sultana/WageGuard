"use client";

import { useLanguage } from "@/lib/language";
import { useRef, useState } from "react";
import { Calculator, ScanLine } from "lucide-react";
import { AuditForm } from "@/components/audit-form";
import { PayslipScanner, type ReviewedScan } from "@/components/payslip-scanner";
import { Button } from "@/components/ui/button";

const steps = ["Upload", "Extract", "Review", "Audit", "Report"] as const;
type Stage = typeof steps[number];

export function AuditExperience() {
  const { t, number } = useLanguage();
  const [mode, setMode] = useState<"manual" | "scan">("manual");
  const [stage, setStage] = useState<Stage>("Audit");
  const [reviewed, setReviewed] = useState<ReviewedScan>();
  const [version, setVersion] = useState(0);
  const notice = useRef<HTMLParagraphElement>(null);
  const confirmed = mode === "scan" && Boolean(reviewed);

  function changeMode(next: typeof mode) {
    if (next === mode) return;
    setMode(next);
    setStage(next === "manual" || reviewed ? "Audit" : "Upload");
  }

  function confirm(scan: ReviewedScan) {
    setReviewed(scan);
    setVersion(value => value + 1);
    setStage("Audit");
    requestAnimationFrame(() => notice.current?.focus());
  }

  return <>
    <div className="audit-entry">
      <div className="actions" role="group" aria-label={t("Audit entry method")}>
        <Button className="action" variant={mode === "scan" ? "default" : "outline"} aria-pressed={mode === "scan"} onClick={() => changeMode("scan")}><ScanLine /> {t("Scan a payslip")}</Button>
        <Button className="action" variant={mode === "manual" ? "default" : "outline"} aria-pressed={mode === "manual"} onClick={() => changeMode("manual")}><Calculator /> {t("Enter salary manually")}</Button>
      </div>
      <ol className="audit-steps" aria-label={t("Audit workflow progress")}>
        {(mode === "manual" ? steps.slice(3) : steps).map((step, index) => <li key={step} aria-current={stage === step ? "step" : undefined} data-complete={steps.indexOf(step) < steps.indexOf(stage)}>
          <span aria-hidden="true">{number(index + 1)}</span>{t(step)}
        </li>)}
      </ol>
    </div>
    <div hidden={mode !== "manual"}><AuditForm onStage={setStage} /></div>
    {mode === "scan" && (confirmed ? <>
      <div className="scan-handoff"><p ref={notice} tabIndex={-1}>{t("Reviewed values copied into the audit. Fill missing fields and verify the actual payment before calculating.")}</p>
        <Button className="action" variant="outline" onClick={() => { setReviewed(undefined); setStage("Upload"); }}>{t("Scan another payslip")}</Button>
      </div>
      <AuditForm key={version} reviewed={reviewed} onStage={setStage} />
    </> : <PayslipScanner onConfirm={confirm} onStage={setStage} />)}
  </>;
}
