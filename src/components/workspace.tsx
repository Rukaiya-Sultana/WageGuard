"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { BookOpen, Calculator, FileText, History, LayoutDashboard, LockKeyhole, Scale, MessageCircle, UserRound } from "lucide-react";
import { ActionLink, Brand } from "@/components/brand";
import { LanguageControl } from "@/components/language";
import { useLanguage } from "@/lib/language";
import { refreshCloud, useCloudAccount } from "@/lib/audit-store";

const navigation = [
  ["/dashboard", "Overview", LayoutDashboard],
  ["/audit", "New audit", Calculator],
  ["/history", "Audit history", History],
  ["/reports", "Reports", FileText],
  ["/rights", "Worker resources", Scale],
  ["/docs", "Methodology", BookOpen],
  ["/advisor", "Worker advisor", MessageCircle],
  ["/account", "Personal account", UserRound],
] as const;

export function Workspace({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t } = useLanguage();
  const cloud = useCloudAccount();
  const synced = cloud.status === "account" && !cloud.guestOverride;
  useEffect(() => {
    void refreshCloud();
    const refresh = () => { if (!document.hidden) void refreshCloud(); };
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    const channel = "BroadcastChannel" in window ? new BroadcastChannel("wageguard-auth") : null;
    channel?.addEventListener("message", refresh);
    return () => {
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
      channel?.close();
    };
  }, []);
  return <div className="workspace">
    <aside className="sidebar"><Brand /><div className="sidebar-label">{t("WORKSPACE")}</div>
      <nav aria-label={t("Workspace navigation")}>{navigation.map(([href, label, Icon]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon size={17} /> {t(label)}</Link>)}</nav>
      <div className="sidebar-privacy"><LockKeyhole size={16} /><span>{t(synced ? "Synced workspace" : "Local workspace")}<br /><Link href="/history#privacy">{t("Manage audit data")}</Link></span></div>
    </aside>
    <div className="workspace-body">
      <div className="workspace-top"><span>WageGuard <span className="slash">/</span> {t(navigation.find(([href]) => href === path)?.[1] ?? "")}</span><div className="workspace-utilities"><span className="tag"><span className="dot" /> {t(synced ? "Synced workspace" : "Local workspace")}</span><LanguageControl />{cloud.status !== "account" && path !== "/login" && <ActionLink href="/login">{t("Sign in")}</ActionLink>}</div></div>
      <main id="main-content" className="workspace-main" tabIndex={-1}>{children}</main>
    </div>
  </div>;
}
