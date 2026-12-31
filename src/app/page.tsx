"use client";

import { useLanguage } from "@/lib/language";
import Link from "next/link";
import { ArrowDown, ArrowRight, Calculator, FileCheck, Fingerprint, ScanSearch, ShieldCheck } from "lucide-react";
import { ActionLink, Brand } from "@/components/brand";
import { Preview } from "@/components/preview";
import { LanguageControl } from "@/components/language";

const steps = [
  { icon: Calculator, title: "Enter your pay details", text: "Use one pay period. Add your regular pay, overtime hours and rate, allowances, and deductions." },
  { icon: ScanSearch, title: "Review the difference", text: "See what your figures add up to and compare the estimate with the amount you received." },
  { icon: FileCheck, title: "Keep a clear record", text: "Save the audit on this browser and download a PDF to keep with your pay documents." },
];

export default function Home() {
  const { t } = useLanguage();
  return <>
    <header className="site-header"><div className="site-wrap site-nav">
      <Brand />
      <nav aria-label={t("Main navigation")}><Link href="#how-it-works">{t("How it works")}</Link><Link href="/rights">{t("Worker resources")}</Link></nav>
      <div className="workspace-utilities"><LanguageControl /><ActionLink href="/dashboard" variant="outline">{t("Open dashboard")} <ArrowRight /></ActionLink><ActionLink href="/login">{t("Sign in")}</ActionLink></div>
    </div></header>
    <main id="main-content" tabIndex={-1}>
      <section className="site-wrap hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="dot" /> {t("WAGE TRANSPARENCY · BANGLADESH")}</div>
          <h1>{t("Know what your")}<br className="desktop-break" /> <em>{t("work is worth.")}</em></h1>
          <p>{t("Check what you expected to earn against what you received. See every step of the calculation and keep a record you can refer to.")}</p>
          <div className="actions"><ActionLink href="/audit">{t("Start a wage audit")} <ArrowRight /></ActionLink><a className="text-link" href="#how-it-works">{t("How it works")} <ArrowDown size={15} /></a></div>
          <div className="hero-privacy"><Fingerprint size={18} /> {t("No account needed. Saved audits stay in this browser.")}</div>
        </div>
        <Preview />
      </section>
      <div className="context-strip"><div className="site-wrap"><span>{t("Built for wage-based workers in Bangladesh")}</span><span>{t("SEU CS SPARK 2026")} <i /> {t("Domain A")}</span></div></div>
      <section className="site-wrap editorial">
        <div><div className="eyebrow">{t("WAGE DISCREPANCIES")}</div><h2>{t("A payslip can leave questions unanswered.")}</h2></div>
        <p>{t("When regular pay, overtime, allowances, and deductions appear in different places, it can be hard to reconcile the final payment. WageGuard puts those figures in one calculation so you can identify which amounts to check.")}</p>
      </section>
      <section id="how-it-works" className="process"><div className="site-wrap">
        <div className="eyebrow">{t("THE AUDIT WORKFLOW")}</div><h2>{t("How WageGuard works")}</h2>
        <div className="steps">{steps.map(({ icon: Icon, title, text }) => <article key={title}><span className="feature-icon"><Icon size={22} /></span><h3>{t(title)}</h3><p>{t(text)}</p></article>)}</div>
      </div></section>
      <section className="site-wrap alignment"><div className="alignment-box">
        <div><div className="eyebrow"><ShieldCheck size={17} /> {t("SDG 8 · TARGET 8.8")}</div><h2>{t("Decent work starts with clarity.")}</h2><p>{t("Target 8.8 calls for protecting labour rights and promoting safe and secure working environments. WageGuard helps workers understand and document their pay.")}</p><a className="text-link" href="https://sdgs.un.org/goals/goal8">{t("Read the UN target")} <ArrowRight size={16} /></a></div>
        <ActionLink href="/audit" variant="outline">{t("Check your pay")} <ArrowRight /></ActionLink>
      </div></section>
    </main>
    <footer className="site-footer"><div className="site-wrap"><Brand /><span>{t("SEU CS SPARK 2026 · Domain A")}</span><nav aria-label={t("Footer")}><Link href="/docs">{t("Methodology")}</Link><Link href="/rights">{t("Worker resources")}</Link></nav></div></footer>
  </>;
}
