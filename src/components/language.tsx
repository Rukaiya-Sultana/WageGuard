"use client";

import { useEffect } from "react";
import { setLanguage, useLanguage } from "@/lib/language";

export function T({ children }: { children: string }) {
  return useLanguage().t(children);
}

export function LanguageControl() {
  const { language } = useLanguage();
  return <select className="language-control" aria-label="Language / ভাষা" value={language}
    onChange={event => setLanguage(event.target.value === "bn" ? "bn" : "en")}>
    <option value="en" lang="en">English</option><option value="bn" lang="bn">বাংলা</option>
  </select>;
}

export function LocaleMetadata() {
  const { language, t } = useLanguage();
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return <a className="skip-link" href="#main-content">{t("Skip to main content")}</a>;
}
