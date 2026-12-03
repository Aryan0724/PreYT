export function inAppApp(
  ua = typeof navigator !== "undefined" ? navigator.userAgent : "",
): string | null {
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "Facebook";
  if (/LinkedInApp/i.test(ua)) return "LinkedIn";
  if (/Snapchat/i.test(ua)) return "Snapchat";
  if (/Twitter|TwitterAndroid/i.test(ua)) return "X";
  if (/MicroMessenger/i.test(ua)) return "WeChat";
  if (/; wv\)/i.test(ua)) return "WebView";
  return null;
}

export function isAndroid(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent);
}

export function chromeIntentUrl(): string {
  if (typeof window === "undefined") return "";
  const { host, pathname, search } = window.location;
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;end`;
}
