"use client";

import { useEffect, useState } from "react";
import { getOpeningStatus } from "@/lib/hours";

export function OpeningStatus() {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const timer = window.setInterval(refresh, 15_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const status = now === undefined ? undefined : getOpeningStatus(now);
  return (
    <p className="opening-status">
      {status && <><span className="status-dot" data-open={status.open} aria-hidden="true" />
      <strong>{status.label}</strong><span> · {status.detail}</span></>}
    </p>
  );
}
