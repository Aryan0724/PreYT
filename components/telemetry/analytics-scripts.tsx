"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import { captureUtm } from "@/lib/analytics";

export function AnalyticsScripts() {
  const pathname = usePathname();
  const isAdmin = Boolean(pathname?.startsWith("/dashboard/admin"));

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get("internal") === "1") {
        localStorage.setItem("preyt_internal", "1");
      }
      const internal =
        localStorage.getItem("preyt_internal") === "1" ||
        window.location.pathname.startsWith("/dashboard");
      if (internal) {
        const w = window as unknown as {
          gtag?: (...args: unknown[]) => void;
          clarity?: (...args: unknown[]) => void;
        };
        w.gtag?.("set", { traffic_type: "internal" });
        w.clarity?.("set", "internal", "1");
      }
    } catch {}
    captureUtm();
  }, [pathname]);

  if (isAdmin) {
    return null;
  }

  return (
    <>
      <GoogleAnalytics gaId="G-XBGTFZ9358" />
      <Script id="microsoft-clarity" strategy="lazyOnload">
        {`
          (function(c,l,a,r,i,t,y){
              if (typeof location !== "undefined" && location.pathname.indexOf("/dashboard/admin") === 0) return;
              if (typeof navigator !== "undefined" && (navigator.webdriver || /HeadlessChrome|bot|crawler|spider/i.test(navigator.userAgent))) return;
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "z5yn59w3x4");
        `}
      </Script>
    </>
  );
}
