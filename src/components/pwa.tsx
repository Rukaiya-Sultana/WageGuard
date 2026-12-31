"use client";

import { useEffect, useSyncExternalStore } from "react";
import { setGuestWorkspace, useCloudAccount } from "@/lib/audit-store";
import { useLanguage } from "@/lib/language";
import { Button } from "@/components/ui/button";

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function PwaSupport() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const { t } = useLanguage();
  const cloud = useCloudAccount();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator) || !online) return;
    void navigator.serviceWorker.register("/sw.js").then(async () => {
      const registration = await navigator.serviceWorker.ready;
      registration.active?.postMessage("warm-manual-audit");
    }).catch(() => {});
  }, [online]);

  if (online) return null;
  return <div className="offline-banner" role="status">
    <span>{t("Offline. Manual wage checks are available. Cloud sync and AI need a connection.")}</span>
    <a className="text-link" href="/audit">{t("Open manual audit")}</a>
    {cloud.status === "account" && !cloud.guestOverride && <Button variant="outline" className="action" onClick={() => setGuestWorkspace(true)}>{t("Switch to local guest audits")}</Button>}
  </div>;
}
