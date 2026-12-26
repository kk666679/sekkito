import Image from "next/image";

export function Poster() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0 bg-[#050505]" />
      <div className="absolute -left-32 top-[-10%] h-[55vw] w-[55vw] rounded-full bg-[#B7FF3C]/20 blur-[130px]" />
      <div className="absolute right-[-10%] top-[20%] h-[45vw] w-[45vw] rounded-full bg-[#B7FF3C]/12 blur-[140px]" />
      <div className="absolute bottom-[-10%] left-[30%] h-[40vw] w-[40vw] rounded-full bg-[#16A37A]/10 blur-[120px]" />
      <div className="absolute left-1/2 top-[48%] w-[min(1300px,150vw)] -translate-x-[18%] -translate-y-1/2 opacity-[0.28] md:w-[min(1300px,100vw)] md:-translate-x-[6%] md:opacity-[0.36]">
        
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/45 to-transparent" />
      <svg className="absolute inset-0 h-full w-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="72" height="72" patternUnits="userSpaceOnUse">
            <path d="M 72 0 L 0 0 0 72" fill="none" stroke="white" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
