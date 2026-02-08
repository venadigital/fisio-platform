"use client";

import { useEffect } from "react";
import { flushQueue } from "@/lib/offlineQueue";

export function OfflineSync() {
  useEffect(() => {
    flushQueue();
    const onOnline = () => flushQueue();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, []);

  return null;
}
