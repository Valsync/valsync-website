"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// One page view per navigation for the owner's dashboard (tier service /admin).
// No cookies or ids: the server counts a visitor once a day from a hash it can't reverse.
const ENDPOINT = "https://valsync.92-5-5-179.sslip.io/v1/ping";

export default function VisitCounter() {
  const pathname = usePathname();
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.sendBeacon) return;
    navigator.sendBeacon(ENDPOINT, new Blob(["{}"], { type: "text/plain" }));
  }, [pathname]);
  return null;
}
