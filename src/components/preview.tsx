"use client";

import { useLanguage } from "@/lib/language";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ChartNoAxesColumnIncreasing, ShieldCheck } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { previewAudit, syntheticAudits } from "@/lib/synthetic";

export function Preview() {
  const { t, money, payMonth } = useLanguage();
  const reduced = useReducedMotion();
  const result = previewAudit;
  return <div className="preview-stage">
    <motion.div className="preview-card" initial={reduced ? false : { y: 12 }} animate={{ y: 0 }} transition={{ duration: 0.45 }}>
      <div className="preview-top"><span><span className="preview-icon"><ChartNoAxesColumnIncreasing size={17} /></span> {t("Compensation review")}</span><span className="tag">{t("Synthetic demo")}</span></div>
      <Tabs defaultValue="overview">
        <TabsList aria-label={t("Product preview")} className="preview-tabs">
          <TabsTrigger value="overview">{t("Overview")}</TabsTrigger><TabsTrigger value="breakdown">{t("Breakdown")}</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="preview-content">
          <div className="small">{t("{period} pay period", { period: payMonth(result.input.period) })}</div>
          <div className="preview-total">{money(result.expected)} <span>{t("expected pay")}</span></div>
          <div className="mini-chart" aria-hidden="true">
            {syntheticAudits.map((item, index) => <div key={item.input.period} className={index === 5 ? "current" : ""}><i style={{ height: `${item.expected / 245}%` }} /><i style={{ height: `${item.input.actual / 245}%` }} /></div>)}
          </div>
          <div className="mini-axis" aria-hidden="true">{["Jan","Feb","Mar","Apr","May","Jun"].map(item => <span key={item}>{t(item)}</span>)}</div>
        </TabsContent>
        <TabsContent value="breakdown" className="preview-content preview-breakdown">
          <dl>
            <div><dt>{t("Regular compensation")}</dt><dd>{money(result.input.regular)}</dd></div>
            <div><dt>{t("Overtime, allowances and deductions")}</dt><dd>{money(0)}</dd></div>
            <div><dt>{t("Actual payment")}</dt><dd>{money(result.input.actual)}</dd></div>
          </dl>
        </TabsContent>
      </Tabs>
      <div className="preview-alert"><ArrowDownRight size={18} /><span>{t("Potential underpayment")}</span><strong>{money(result.difference)}</strong></div>
    </motion.div>
    <div className="preview-note"><ShieldCheck size={14} /> {t("Based on example pay figures")}</div>
  </div>;
}
