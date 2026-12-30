import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Brand() {
  return <Link href="/" className="brand"><span className="brand-mark"><ShieldCheck size={20} /></span>WageGuard</Link>;
}

export function ActionLink({ href, children, variant = "default" }: {
  href: string;
  children: React.ReactNode;
  variant?: "default" | "outline";
}) {
  return <Button asChild variant={variant} className="action"><Link href={href}>{children}</Link></Button>;
}
