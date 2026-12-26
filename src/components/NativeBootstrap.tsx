"use client";

import { useEffect } from "react";
import { initPush } from "@/lib/push";

export function NativeBootstrap() {
  useEffect(() => {
    void initPush();
  }, []);

  return null;
}
