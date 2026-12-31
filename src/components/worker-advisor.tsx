"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, BookOpen, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateAudit } from "@/domain/audit/engine";
import { rightsTopics, rightsVerified } from "@/content/rights";
import { advisorAudit, selectGuidance } from "@/domain/advisor/guidance";
import { useAudits, useCloudAccount } from "@/lib/audit-store";
import { useLanguage } from "@/lib/language";

type Topic = typeof rightsTopics[number]["id"];

export function WorkerAdvisor({ configured }: { configured: boolean }) {
  const { language, t, payMonth, money } = useLanguage();
  const { records } = useAudits();
  const cloud = useCloudAccount();
  const [question, setQuestion] = useState("");
  const [preferred, setPreferred] = useState<Topic | "">("");
  const [auditId, setAuditId] = useState("");
  const [findingId, setFindingId] = useState("");
  const [consent, setConsent] = useState(false);
  const [includeAudit, setIncludeAudit] = useState(false);
  const [useAI, setUseAI] = useState(false);
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<{ topic?: Topic; mode: "local" | "ai"; text?: string }>();
  const [error, setError] = useState("");
  const index = language === "bn" ? 1 : 0;
  const chosen = records.find(item => item.id === auditId);
  const result = chosen && calculateAudit(chosen.input);
  const finding = result && (result.findings.find(item => item.category === findingId) ?? result.findings[0]);
  const topic = answer && rightsTopics.find(item => item.id === answer.topic);
  const remote = configured && cloud.status === "account";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const local = selectGuidance(question, preferred || undefined, finding?.category);
    setAnswer({ mode: "local", topic: local?.id });
    if (!remote || !useAI) return;
    if (!consent || question.trim().length < 3) {
      setError("Enter a question and confirm consent before using AI.");
      return;
    }
    const sharedTopic = selectGuidance(question, preferred || undefined, includeAudit ? finding?.category : undefined);
    if (!sharedTopic) {
      setError("Choose a rights topic for a sourced answer.");
      return;
    }
    setBusy(true);
    setConsent(false);
    try {
      const response = await fetch("/api/advisor", {
        method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store",
        signal: AbortSignal.timeout(23_000),
        body: JSON.stringify({ question, language, topic: sharedTopic.id, consent: true, ...(includeAudit && result && finding ? { audit: advisorAudit(result, finding.category) } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? "AI is unavailable. Use local guidance.");
      else setAnswer(data);
    } catch { setError("AI is unavailable. Use local guidance."); }
    finally { setBusy(false); }
  }

  return <div className="advisor-layout">
    <section className="panel auth-panel"><span className="feature-icon"><MessageCircle size={22} /></span><h2>{t("Ask about your pay")}</h2>
      <p>{t("Use the local guidance library or choose a saved finding for context. Avoid typing names, account numbers, or document text.")}</p>
      <form onSubmit={event => void submit(event)}>
        <label className="field">{t("Your question")}<textarea className="advisor-question" rows={3} maxLength={600} value={question} onChange={event => setQuestion(event.target.value)} placeholder={t("For example: How can I check overtime pay?")} /></label>
        <label className="field">{t("Rights topic")}<select value={preferred} onChange={event => setPreferred(event.target.value as Topic | "")}><option value="">{t("Match my question")}</option>{rightsTopics.map(item => <option key={item.id} value={item.id}>{item.title[index]}</option>)}</select></label>
        {records.length > 0 && <label className="field">{t("Saved audit (optional)")}<select value={auditId} onChange={event => { setAuditId(event.target.value); setFindingId(""); setIncludeAudit(false); }}><option value="">{t("No audit selected")}</option>{records.map(item => <option key={item.id} value={item.id}>{payMonth(item.input.period)} · {money(item.input.actual)}{item.input.source === "synthetic" ? ` · ${t("Synthetic")}` : ""}</option>)}</select></label>}
        {result && Boolean(result.findings.length) && <label className="field">{t("Finding to explain")}<select value={finding?.category} onChange={event => setFindingId(event.target.value)}>{result.findings.map(item => <option key={item.category} value={item.category}>{t(item.title)}</option>)}</select></label>}
        <p className="small">{t(remote ? "Optional AI requires consent. Local guidance stays on this device." : "Deterministic guidance is active. Optional AI requires a configured provider and sign-in.")}</p>
        {remote && <label className="scan-check"><input type="checkbox" checked={useAI} onChange={event => { setUseAI(event.target.checked); setConsent(false); setIncludeAudit(false); }} /> {t("Use optional AI for this question")}</label>}
        {remote && useAI && <>
          <label className="scan-check"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /> {t("I consent to sending my question to the configured AI provider.")}</label>
          {finding && <label className="scan-check"><input type="checkbox" checked={includeAudit} onChange={event => setIncludeAudit(event.target.checked)} /> {t("Also share these audit amounts and finding category with the AI provider.")}</label>}
        </>}
        <Button className="action" type="submit" disabled={busy || (!question.trim() && !preferred && !finding)}>{t(busy ? "Please wait…" : "Get guidance")}</Button>
      </form>
    </section>
    <section className="panel auth-panel" aria-live="polite"><span className="feature-icon"><BookOpen size={21} /></span><h2>{t("Guidance and sources")}</h2>
      {finding && <div className="advisor-finding"><strong>{t(finding.title)}</strong><p>{t(finding.explanation)}</p><p>{t(finding.nextAction)}</p></div>}
      {answer ? <><span className="tag">{t(answer.mode === "ai" ? "AI-assisted explanation" : "Deterministic guidance")}</span>
        {answer.mode === "ai" && <div className="advisor-text">{answer.text}</div>}
        {topic ? <article className="rights-topic advisor-topic"><h3>{topic.title[index]}</h3>
          {answer.mode === "local" && <><p>{topic.scope[index]}</p><p>{topic.note[index]}</p><p>{topic.action[index]}</p></>}
          <ul>{topic.sources.map(source => <li key={source.href}><a className="text-link" href={language === "bn" && "banglaHref" in source ? source.banglaHref : source.href}>{source.label[index]} <ArrowUpRight size={14} /></a></li>)}</ul>
          <small>{t("Sources checked {date}", { date: rightsVerified })}</small>
        </article> : <p>{t("Choose a rights topic for a sourced answer.")}</p>}
      </> : <p>{t("Select a topic or ask a question to see guidance here.")}</p>}
      {error && <p className="notice" role="status">{t(error)}</p>}
      <p className="small">{t("Educational guidance only. An audit difference does not establish a legal violation.")}</p>
    </section>
  </div>;
}
