"use client";

import { useEffect, useState } from "react";
import { detectCapability, type Capability } from "./device";

export function useCapability() {
  const [cap, setCap] = useState<Capability | null>(null);
  useEffect(() => {
    void detectCapability().then(setCap);
  }, []);
  return cap;
}
