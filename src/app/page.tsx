import Link from "next/link";
import { ArrowDown, ArrowRight, Calculator, FileCheck, Fingerprint, ScanSearch, ShieldCheck } from "lucide-react";
import { ActionLink, Brand } from "@/components/brand";
import { Preview } from "@/components/preview";

const steps = [
  { icon: Calculator, title: "Enter your pay details", text: "Use one pay period. Add your regular pay, overtime hours and rate, allowances, and deductions." },
  { icon: ScanSearch, title: "Review the difference", text: "See what your figures add up to and compare the estimate with the amount you received." },
  { icon: FileCheck, title: "Keep a clear record", text: "Save the audit on this browser and download a PDF to keep with your pay documents." },
];

export default function Home() {
  return <>
    <header className="site-header"><div className="site-wrap site-nav">
      <Brand />
      <nav aria-label="Main navigation"><Link href="#how-it-works">How it works</Link><Link href="/rights">Worker resources</Link></nav>
      <ActionLink href="/dashboard" variant="outline">Open dashboard <ArrowRight /></ActionLink>
    </div></header>
    <main id="main-content">
      <section className="site-wrap hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="dot" /> WAGE TRANSPARENCY · BANGLADESH</div>
          <h1>Know what your<br className="desktop-break" /> <em>work is worth.</em></h1>
          <p>Check what you expected to earn against what you received. See every step of the calculation and keep a record you can refer to.</p>
          <div className="actions"><ActionLink href="/audit">Start a wage audit <ArrowRight /></ActionLink><a className="text-link" href="#how-it-works">How it works <ArrowDown size={15} /></a></div>
          <div className="hero-privacy"><Fingerprint size={18} /> No account needed. Saved audits stay in this browser.</div>
        </div>
        <Preview />
      </section>
      <div className="context-strip"><div className="site-wrap"><span>Built for wage-based workers in Bangladesh</span><span>SEU CS SPARK 2026 <i /> Domain A</span></div></div>
      <section className="site-wrap editorial">
        <div><div className="eyebrow">WAGE DISCREPANCIES</div><h2>A payslip can leave questions unanswered.</h2></div>
        <p>When regular pay, overtime, allowances, and deductions appear in different places, it can be hard to reconcile the final payment. WageGuard puts those figures in one calculation so you can identify which amounts to check.</p>
      </section>
      <section id="how-it-works" className="process"><div className="site-wrap">
        <div className="eyebrow">THE AUDIT WORKFLOW</div><h2>How WageGuard works</h2>
        <div className="steps">{steps.map(({ icon: Icon, title, text }) => <article key={title}><span className="feature-icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>
      <section className="site-wrap alignment"><div className="alignment-box">
        <div><div className="eyebrow"><ShieldCheck size={17} /> SDG 8 · TARGET 8.8</div><h2>Decent work starts with clarity.</h2><p>Target 8.8 calls for protecting labour rights and promoting safe and secure working environments. WageGuard helps workers understand and document their pay.</p><a className="text-link" href="https://sdgs.un.org/goals/goal8">Read the UN target <ArrowRight size={16} /></a></div>
        <ActionLink href="/audit" variant="outline">Check your pay <ArrowRight /></ActionLink>
      </div></section>
    </main>
    <footer className="site-footer"><div className="site-wrap"><Brand /><span>SEU CS SPARK 2026 · Domain A</span><nav aria-label="Footer"><Link href="/docs">Methodology</Link><Link href="/rights">Worker resources</Link></nav></div></footer>
  </>;
}
