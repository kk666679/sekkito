export type Capability = {
  webgpu: boolean;
  webgl2: boolean;
  lowPower: boolean;
  reducedMotion: boolean;
};

export async function detectCapability(): Promise<Capability> {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const dpr = window.devicePixelRatio || 1;

  // 2026 heuristic: coarse pointer + high DPR ≈ mid-range mobile
  const lowPower = coarse && dpr > 1.5;

  let webgpu = false;
  if ("gpu" in navigator) {
    try {
      const adapter = await (navigator as any).gpu.requestAdapter();
      webgpu = !!adapter;
    } catch {
      webgpu = false;
    }
  }

  const webgl2 = !!document.createElement("canvas").getContext("webgl2");
  return { webgpu, webgl2, lowPower, reducedMotion };
}
