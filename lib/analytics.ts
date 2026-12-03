// lib/analytics.ts
type P = Record<string, string | number | boolean | undefined>;

export function track(event: string, params: P = {}) {
  if (typeof window === "undefined") return;
  const payload = { ...params, page_path: window.location.pathname };
  try {
    (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.(
      "event",
      event,
      payload,
    );
  } catch {}
  try {
    (window as unknown as { clarity?: (...args: unknown[]) => void }).clarity?.(
      "event",
      event,
    );
  } catch {}
}

export function trackOnce(key: string, event: string, params: P = {}) {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem("t:" + key)) return;
    sessionStorage.setItem("t:" + key, "1");
  } catch {}
  track(event, params);
}

// first-touch attribution (UTM) saved once per browser
export function captureUtm() {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem("preyt_utm")) return;
    const q = new URLSearchParams(window.location.search);
    const utm = {
      source: q.get("utm_source") || document.referrer || "direct",
      medium: q.get("utm_medium") || "",
      campaign: q.get("utm_campaign") || "",
      landing: window.location.pathname,
    };
    localStorage.setItem("preyt_utm", JSON.stringify(utm));
  } catch {}
}

export function getUtm(): P {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem("preyt_utm") || "{}") as P;
  } catch {
    return {};
  }
}
