"use client";

import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { rightsTopics, rightsVerified } from "@/content/rights";
import { useLanguage } from "@/lib/language";

export function RightsCentre() {
  const { language, t } = useLanguage();
  const index = language === "bn" ? 1 : 0;
  const [query, setQuery] = useState("");
  const words = query.normalize("NFC").toLowerCase().trim().split(/\s+/u).filter(Boolean);
  const topics = rightsTopics.filter(topic => {
    const searchable = [topic.keywords, ...topic.title, ...topic.note, ...topic.scope, ...topic.action].join(" ").normalize("NFC").toLowerCase();
    return words.every(word => searchable.includes(word));
  });
  const verified = new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(rightsVerified));
  return <section className="rights-centre">
    <div className="rights-intro"><p>{t("This guide is educational. A worker’s classification and workplace can change which rules apply. The audit always uses the rate you enter.")}</p></div>
    <label className="rights-search"><span>{t("Search worker rights")}</span><span><Search size={17} aria-hidden /><Input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t("Try overtime, deductions, or EPZ")} /></span></label>
    <p className="small rights-count" role="status">{t("Topics shown: {count}", { count: topics.length })}</p>
    {topics.length === 0 && <p className="monthly-empty">{t("No topics match. Try another word in English or Bangla.")}</p>}
    {topics.map(topic => <article className="rights-topic" key={topic.id} id={topic.id}>
      <h2>{topic.title[index]}</h2>
      <p className="rights-scope"><strong>{t("Who this covers")}</strong> {topic.scope[index]}</p>
      <p>{topic.note[index]}</p><p>{topic.action[index]}</p>
      <ul>{topic.sources.map(source => <li key={source.href}><a className="text-link" href={language === "bn" && "banglaHref" in source ? source.banglaHref : source.href}>{source.label[index]} <ArrowUpRight size={15} /></a></li>)}</ul>
      <p className="small">{t("Sources checked {date}", { date: verified })}</p>
    </article>)}
  </section>;
}
