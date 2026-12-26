"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { App, type URLOpenListenerEvent } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";

export function DeepLinkListener() {
  const router = useRouter();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let handle: { remove: () => Promise<void> } | undefined;

    void App.addListener("appUrlOpen", ({ url }: URLOpenListenerEvent) => {
      try {
        const parsed = new URL(url);
        const path = `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
        router.push(path);
      } catch {
        // Ignore malformed deep links.
      }
    }).then((h) => {
      handle = h;
    });

    return () => {
      void handle?.remove();
    };
  }, [router]);

  useEffect(() => {
    const onNavigate = (event: Event) => {
      const detail = (event as CustomEvent<{ path?: string }>).detail;
      if (detail?.path) router.push(detail.path);
    };
    window.addEventListener("sekkito:navigate", onNavigate);
    return () => window.removeEventListener("sekkito:navigate", onNavigate);
  }, [router]);

  return null;
}
