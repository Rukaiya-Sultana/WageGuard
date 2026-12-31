import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/noto-sans-bengali/wght.css";
import { LocaleMetadata } from "@/components/language";
import { PwaSupport } from "@/components/pwa";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "WageGuard — Wage transparency for workers", template: "%s · WageGuard" },
  description: "Check your pay, understand differences, and keep a clear record of your wages.",
  icons: { icon: "/wageguard.svg", apple: "/wageguard-192.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full">
        <LocaleMetadata />
        <PwaSupport />
        {children}
      </body>
    </html>
  );
}
