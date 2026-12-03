"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { chromeIntentUrl, inAppApp, isAndroid } from "@/lib/inapp";
import { trackOnce } from "@/lib/analytics";

const subscribe = () => () => {};

export function useInAppBrowser() {
  const app = useSyncExternalStore(
    subscribe,
    () => inAppApp(),
    () => null,
  );
  const android = useSyncExternalStore(
    subscribe,
    () => isAndroid(),
    () => false,
  );

  useEffect(() => {
    if (app) {
      trackOnce("inapp", "inapp_browser_notice_shown", { ua_app: app });
    }
  }, [app]);

  return { app, android };
}

export function InAppBrowserBanner({ dismissible = true }: { dismissible?: boolean }) {
  const { app, android } = useInAppBrowser();
  const [dismissed, setDismissed] = useState(false);

  if (!app || dismissed) return null;

  return (
    <div
      role="region"
      aria-label="In-app browser notice"
      style={{
        background: "#FEF3C7",
        color: "#78350F",
        borderBottom: "1px solid #F59E0B",
        padding: "8px 16px",
        fontSize: "13px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        flexWrap: "wrap",
        position: "relative",
        zIndex: 60,
      }}
    >
      <span>
        You&apos;re in the {app} browser. Google sign-in doesn&apos;t work here. Use email below, or open this page in your browser.
      </span>
      {android ? (
        <button
          type="button"
          onClick={() => {
            const url = chromeIntentUrl();
            if (url) window.location.href = url;
          }}
          style={{
            background: "#111827",
            color: "#ffffff",
            border: "none",
            borderRadius: "6px",
            padding: "4px 10px",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Open in Chrome
        </button>
      ) : (
        <span style={{ fontWeight: 600 }}>Tap ⋯ then &lsquo;Open in Safari&rsquo;</span>
      )}
      {dismissible && (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss browser notice"
          style={{
            background: "transparent",
            border: "none",
            color: "#78350F",
            cursor: "pointer",
            fontSize: "16px",
            lineHeight: 1,
            marginLeft: "4px",
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}
