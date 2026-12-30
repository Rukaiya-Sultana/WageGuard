"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Calculator, FileText, History, LayoutDashboard, LockKeyhole, Scale } from "lucide-react";
import { Brand } from "@/components/brand";
import { LanguageControl } from "@/components/language";
import { useLanguage } from "@/lib/language";

const navigation = [
  ["/dashboard", "Overview", LayoutDashboard],
  ["/audit", "New audit", Calculator],
  ["/history", "Audit history", History],
  ["/reports", "Reports", FileText],
  ["/rights", "Worker resources", Scale],
  ["/docs", "Methodology", BookOpen],
] as const;

export function Workspace({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t } = useLanguage();
  return <div className="workspace">
    <aside className="sidebar"><Brand /><div className="sidebar-label">{t("WORKSPACE")}</div>
      <nav aria-label={t("Workspace navigation")}>{navigation.map(([href, label, Icon]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon size={17} /> {t(label)}</Link>)}</nav>
      <div className="sidebar-privacy"><LockKeyhole size={16} /><span>{t("Local workspace")}<br /><Link href="/history#privacy">{t("Manage audit data")}</Link></span></div>
    </aside>
    <div className="workspace-body">
      <div className="workspace-top"><span>WageGuard <span className="slash">/</span> {t(navigation.find(([href]) => href === path)?.[1] ?? "")}</span><div className="workspace-utilities"><span className="tag"><span className="dot" /> {t("Local workspace")}</span><LanguageControl /></div></div>
      <main id="main-content" className="workspace-main" tabIndex={-1}>{children}</main>
    </div>
  </div>;
}
