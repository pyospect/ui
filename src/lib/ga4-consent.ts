import { useEffect, useState } from "react";

type Choice = "allow" | "deny" | null;
export type PublicPage = { path: string; title: string };
type TagWindow = Window & {
  dataLayer?: unknown[];
  [key: `ga-disable-${string}`]: boolean | undefined;
};
const STORAGE_KEY = "pyospect-visit-analytics-v1";
const DENIED = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};
const GRANTED = { ...DENIED, analytics_storage: "granted" };

function readChoice(): Choice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "allow" || value === "deny" ? value : null;
  } catch {
    return null;
  }
}

function createTag(id: string, origin: string) {
  const w = window as unknown as TagWindow;
  const disabled = `ga-disable-${id}` as const;
  let allowed = false;
  let current: PublicPage | null = null;
  let script: HTMLScriptElement | null = null;
  let ready = false;
  let configured = false;
  let permissionGranted = false;
  let last: string | null = null;

  function tag(...args: unknown[]) {
    // The Google queue consumes the gtag command arguments object.
    void args;
    // eslint-disable-next-line prefer-rest-params -- Use the Google tag queue arguments format.
    (w.dataLayer ??= []).push(arguments);
  }
  function publish() {
    if (!allowed || !current) {
      w[disabled] = true;
      last = null;
      return;
    }
    w[disabled] = false;
    if (!ready || last === current.path) return;
    const info = {
      page_location: `${origin}${current.path}`,
      page_referrer: `${origin}/`,
      page_title: current.title,
      ignore_referrer: true,
    };
    if (!configured) {
      tag("consent", "default", DENIED);
      tag("consent", "update", GRANTED);
      permissionGranted = true;
      tag("js", new Date());
      tag("config", id, {
        ...info,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_domain: "none",
      });
      configured = true;
    } else {
      if (!permissionGranted) {
        tag("consent", "update", GRANTED);
        permissionGranted = true;
      }
      tag("set", info);
    }
    tag("event", "page_view", { ...info, send_to: id });
    last = current.path;
  }

  return (choice: Choice, page: PublicPage | null) => {
    allowed = choice === "allow";
    current = page;
    if (!allowed && permissionGranted) {
      // Disable first: the denied update must not send a cookieless ping.
      w[disabled] = true;
      tag("consent", "update", DENIED);
      permissionGranted = false;
    }
    publish();
    if (!allowed || !current || script) return;
    script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    script.addEventListener("load", () => {
      ready = true;
      publish();
    }, { once: true });
    script.addEventListener("error", () => {
      script?.remove();
      script = null;
    }, { once: true });
    document.head.append(script);
  };
}

let tag: ReturnType<typeof createTag> | undefined;

export function useVisitAnalytics(id: string | undefined, origin: string, page: PublicPage | null, dev: boolean) {
  const [choice, setChoice] = useState<Choice>(null);
  const enabled = Boolean(id && /^G-[A-Z0-9]{6,20}$/.test(id));
  useEffect(() => {
    if (!enabled) return;
    function sync() {
      setChoice(readChoice());
    }
    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) sync();
    }
    sync();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [enabled]);
  useEffect(() => {
    if (enabled && id && (dev || window.location.origin === origin)) {
      (tag ??= createTag(id, origin))(choice, page);
    }
  }, [choice, dev, enabled, id, origin, page]);

  function choose(value: Exclude<Choice, null>) {
    if (!enabled) return;
    // Drop the queued/current view synchronously upon revocation.
    if (value === "deny") tag?.(value, null);
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch { /* use for this page lifetime */ }
    setChoice(value);
  }

  return { choice, choose, enabled };
}
