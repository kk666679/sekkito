"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, useTexture } from "@react-three/drei";
import * as THREE from "three";

type Props = { className?: string };

function supportsWebGL2() {
  if (typeof window === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return false;
    return true;
  } catch {
    return false;
  }
}

function shouldRun3D() {
  if (typeof navigator === "undefined") return false;
  if (!supportsWebGL2()) return false;
  const conn = (navigator as any).connection;
  if (conn?.saveData) return false;
  if (/2g/.test(conn?.effectiveType || "")) return false;
  return true;
}

function FirstFrameSignal({ onReady }: { onReady: () => void }) {
  const fired = useRef(false);
  useFrame(() => {
    if (!fired.current) {
      fired.current = true;
      onReady();
    }
  });
  return null;
}

function DemandController() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const wake = () => invalidate();
    window.addEventListener("pointermove", wake, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
    return () => {
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [invalidate]);
  return null;
}

function Scene() {
  const batik = useTexture("/assets/batik.jpg", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const wau = useTexture("/assets/wau.jpg", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const penyu = useTexture("/assets/penyu.jpg", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const sekkito = useTexture("/assets/sekkito.png", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const variant = useTexture("/assets/var.png", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });

  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    const { pointer } = state;
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.x * 0.18, 0.04);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -pointer.y * 0.12, 0.04);
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={1.1} />
      <pointLight position={[-3, -2, 4]} intensity={0.6} color="#B7FF3C" />

      <group ref={group}>
        <mesh position={[0, 0, -2.4]} scale={[7.2, 4.6, 1]}>
          <planeGeometry args={[1, 1, 24, 24]} />
          <meshBasicMaterial map={batik} transparent opacity={0.22} depthWrite={false} />
        </mesh>

        <Float speed={1.1} rotationIntensity={0.15} floatIntensity={0.35}>
          <mesh position={[-2.6, 0.9, -0.6]} rotation={[0, 0.25, -0.12]} scale={[1.9, 1.27, 1]}>
            <planeGeometry args={[1, 1, 16, 16]} />
            <meshStandardMaterial map={wau} transparent opacity={0.85} roughness={0.6} metalness={0.05} />
          </mesh>
        </Float>

        <Float speed={0.9} rotationIntensity={0.12} floatIntensity={0.3}>
          <mesh position={[2.4, -0.7, -0.2]} rotation={[0, -0.2, 0.1]} scale={[1.5, 1.5, 1]}>
            <planeGeometry args={[1, 1, 16, 16]} />
            <meshStandardMaterial map={penyu} transparent opacity={0.9} roughness={0.5} metalness={0.05} />
          </mesh>
        </Float>

        <Float speed={1.3} rotationIntensity={0.08} floatIntensity={0.25}>
          <mesh position={[0.2, 0.3, 0.6]} rotation={[0, 0, 0]} scale={[2.6, 1.47, 1]}>
            <planeGeometry args={[1, 1, 16, 16]} />
            <meshStandardMaterial map={sekkito} transparent opacity={0.95} roughness={0.4} metalness={0.1} />
          </mesh>
        </Float>

        <Float speed={0.8} rotationIntensity={0.1} floatIntensity={0.2}>
          <mesh position={[-0.8, -1.6, -1.2]} rotation={[0, 0.15, 0.05]} scale={[2.2, 1.28, 1]}>
            <planeGeometry args={[1, 1, 16, 16]} />
            <meshStandardMaterial map={variant} transparent opacity={0.55} roughness={0.7} metalness={0.02} />
          </mesh>
        </Float>
      </group>
    </>
  );
}

export default function Hero3D({ className }: Props) {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEnabled(shouldRun3D());
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const showCanvas = enabled && inView;

  return (
    <div ref={containerRef} className={className ?? "absolute inset-0"} aria-hidden="true">
      {/* poster-first fallback */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ opacity: ready ? 0 : 1 }}
      >
        <img
          src="/assets/sekkito.png"
          alt=""
          className="h-full w-full object-cover opacity-30"
          loading="eager"
          fetchPriority="high"
        />
      </div>

      {showCanvas && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: ready ? 1 : 0 }}
        >
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            camera={{ position: [0, 0, 5], fov: 45 }}
            frameloop="demand"
            onCreated={() => {}}
          >
            <Suspense fallback={null}>
              <Scene />
              <DemandController />
              <FirstFrameSignal onReady={() => setReady(true)} />
            </Suspense>
          </Canvas>
        </div>
      )}
    </div>
  );
}
