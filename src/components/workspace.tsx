"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Calculator, FileText, History, LayoutDashboard, LockKeyhole, Scale } from "lucide-react";
import { Brand } from "@/components/brand";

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
  return <div className="workspace">
    <aside className="sidebar"><Brand /><div className="sidebar-label">WORKSPACE</div>
      <nav aria-label="Workspace navigation">{navigation.map(([href, label, Icon]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon size={17} /> {label}</Link>)}</nav>
      <div className="sidebar-privacy"><LockKeyhole size={16} /><span>Local workspace<br /><Link href="/history#privacy">Manage audit data</Link></span></div>
    </aside>
    <div className="workspace-body">
      <div className="workspace-top"><span>WageGuard <span className="slash">/</span> {navigation.find(([href]) => href === path)?.[1]}</span><span className="tag"><span className="dot" /> Local workspace</span></div>
      <main id="main-content" className="workspace-main">{children}</main>
    </div>
  </div>;
}
