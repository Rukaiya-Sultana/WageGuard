"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ChartNoAxesColumnIncreasing, ShieldCheck } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { previewAudit, syntheticAudits } from "@/lib/synthetic";
import { money, payMonth } from "@/lib/format";

export function Preview() {
  const reduced = useReducedMotion();
  const result = previewAudit;
  return <div className="preview-stage">
    <motion.div className="preview-card" initial={reduced ? false : { y: 12 }} animate={{ y: 0 }} transition={{ duration: 0.45 }}>
      <div className="preview-top"><span><span className="preview-icon"><ChartNoAxesColumnIncreasing size={17} /></span> Compensation review</span><span className="tag">Synthetic demo</span></div>
      <Tabs defaultValue="overview">
        <TabsList aria-label="Product preview" className="preview-tabs">
          <TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="breakdown">Breakdown</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="preview-content">
          <div className="small">{payMonth(result.input.period)} pay period</div>
          <div className="preview-total">{money(result.expected)} <span>expected pay</span></div>
          <div className="mini-chart" aria-hidden="true">
            {syntheticAudits.map((item, index) => <div key={item.input.period} className={index === 5 ? "current" : ""}><i style={{ height: `${item.expected / 245}%` }} /><i style={{ height: `${item.input.actual / 245}%` }} /></div>)}
          </div>
          <div className="mini-axis" aria-hidden="true">{["Jan","Feb","Mar","Apr","May","Jun"].map(item => <span key={item}>{item}</span>)}</div>
        </TabsContent>
        <TabsContent value="breakdown" className="preview-content preview-breakdown">
          <dl>
            <div><dt>Regular compensation</dt><dd>{money(result.input.regular)}</dd></div>
            <div><dt>Overtime, allowances and deductions</dt><dd>{money(0)}</dd></div>
            <div><dt>Actual payment</dt><dd>{money(result.input.actual)}</dd></div>
          </dl>
        </TabsContent>
      </Tabs>
      <div className="preview-alert"><ArrowDownRight size={18} /><span>Potential underpayment</span><strong>{money(result.difference)}</strong></div>
    </motion.div>
    <div className="preview-note"><ShieldCheck size={14} /> Based on example pay figures</div>
  </div>;
}
