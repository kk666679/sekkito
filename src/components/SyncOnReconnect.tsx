"use client";
import { useEffect } from "react";
import { Network } from "@capacitor/network";
import { App } from "@capacitor/app";
import { flushQueue } from "@/lib/queue";

export function SyncOnReconnect() {
  useEffect(() => {
    const tryFlush = () => {
      void flushQueue();
    };
    const netSub = Network.addListener("networkStatusChange", (s) => {
      if (s.connected) tryFlush();
    });
    const appSub = App.addListener("appStateChange", ({ isActive }) => {
      if (isActive) tryFlush();
    });
    tryFlush();
    return () => {
      void netSub.then((h) => h.remove());
      void appSub.then((h) => h.remove());
    };
  }, []);
  return null;
}
