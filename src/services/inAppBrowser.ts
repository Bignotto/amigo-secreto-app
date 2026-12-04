// Detects the browsers built into other apps (Instagram, Facebook, TikTok...).
// They keep their own storage, separate from Chrome/Safari, so the anonymous
// session (and the user's groups) created there is lost on the real browser.

export interface InAppBrowser {
  app: string | null; // null when it is a webview we can't name
  platform: "android" | "ios" | "other";
}

const KNOWN_APPS: [RegExp, string][] = [
  [/Instagram/i, "Instagram"],
  [/FBAN|FBAV|FB_IAB|FBIOS/i, "Facebook"],
  [/LinkedInApp/i, "LinkedIn"],
  [/BytedanceWebview|musical_ly|TikTok/i, "TikTok"],
  [/Snapchat/i, "Snapchat"],
  [/Pinterest/i, "Pinterest"],
  [/Line\//, "LINE"],
  [/WhatsApp/i, "WhatsApp"],
  [/Telegram/i, "Telegram"],
  [/\bGSA\//, "Google"],
];

export function detectInAppBrowser(
  userAgent: string,
  standalone = false
): InAppBrowser | null {
  // Added to the home screen: its own storage, but that's where the user
  // chose to keep the app.
  if (standalone) return null;

  const isAndroid = /Android/i.test(userAgent);
  const isIos = /iPhone|iPad|iPod/i.test(userAgent);
  const platform = isAndroid ? "android" : isIos ? "ios" : "other";

  const known = KNOWN_APPS.find(([pattern]) => pattern.test(userAgent));
  if (known) return { app: known[1], platform };

  // Android System WebView marks itself with "; wv)"
  if (isAndroid && /; wv\)/.test(userAgent)) return { app: null, platform };
  // Safari, Chrome, Firefox and Edge on iOS all send "Safari/"; a bare
  // WKWebView inside another app doesn't
  if (isIos && /AppleWebKit/.test(userAgent) && !/Safari\//.test(userAgent))
    return { app: null, platform };

  return null;
}

// Android: an intent URL that opens the current page in Chrome, falling back
// to the same page if Chrome isn't installed. The page's own #fragment is kept
// (the personal access link carries its token there).
export function openInChromeUrl(href: string) {
  const url = new URL(href);
  const target = `${url.host}${url.pathname}${url.search}${url.hash}`;
  return (
    `intent://${target}#Intent;scheme=${url.protocol.replace(":", "")};` +
    `package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(href)};end`
  );
}
