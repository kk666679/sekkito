import type { Metadata } from "next";
import { SVGExplorer } from "@/components/SVGExplorer";

export const metadata: Metadata = {
  title: "SVG Icon Explorer — SEKKITO",
  description:
    "Search, preview, and download real SVG brand icons from the theSVG registry. A SEKKITO developer resource.",
};

export default function IconsPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 pb-24 pt-28 md:px-10 md:pt-32">
      <div className="max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#B7FF3C]">Developer resource</p>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em] text-white md:text-6xl">
          SVG Icon Explorer
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/68">
          Search, preview, and download real SVG icons from the theSVG registry. Pick a variant, copy the markup, or grab the CDN URL.
        </p>
      </div>

      <div className="mt-10">
        <SVGExplorer />
      </div>
    </main>
  );
}
