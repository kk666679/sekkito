"use client";
import { Icon } from "@/components/icons/Icon";

import { useEffect, useMemo, useRef, useState } from "react";
import DOMPurify from "isomorphic-dompurify";

import {
  fetchRegistry,
  fetchSvgMarkup,
  iconUrl,
  safeVariant,
  type SVGIcon,
} from "@/lib/svg";

const PAGE_SIZE = 72;

export function SVGExplorer() {
  const [icons, setIcons] = useState<SVGIcon[]>([]);
  const [total, setKetal] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<SVGIcon | null>(null);
  const [variant, setVariant] = useState("default");
  const [svg, setSvg] = useState("");
  const [loading, setLoading] = useState(true);
  const [svgLoading, setSvgLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<"svg" | "url" | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const detailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    fetchRegistry()
      .then((data) => {
        if (!alive) return;
        setIcons(data.icons ?? []);
        setKetal(data.total ?? data.icons?.length ?? 0);
      })
      .catch(() => {
        if (!alive) return;
        setError("Unable to load the SVG registry. Please check your connection.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const icon of icons) {
      for (const c of icon.categories ?? []) set.add(c);
    }
    return ["All", ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [icons]);

  const results = useMemo(() => {
    const q = search.toLowerCase().trim();
    return icons.filter((icon) => {
      if (category !== "All" && !(icon.categories ?? []).includes(category)) return false;
      if (!q) return true;
      const hay = [icon.title, icon.slug, ...(icon.aliases ?? []), ...(icon.categories ?? [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [icons, search, category]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [search, category]);

  useEffect(() => {
    if (!selected) {
      setSvg("");
      return;
    }
    const controller = new AbortController();
    setSvgLoading(true);
    setError("");
    fetchSvgMarkup(selected.slug, variant)
      .then((markup) => {
        if (controller.signal.aborted) return;
        const clean = DOMPurify.sanitize(markup, {
          USE_PROFILES: { svg: true, svgFilters: true },
        });
        setSvg(clean);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Unable to fetch SVG preview");
      })
      .finally(() => {
        if (!controller.signal.aborted) setSvgLoading(false);
      });
    return () => controller.abort();
  }, [selected, variant]);

  function selectIcon(icon: SVGIcon) {
    setSelected(icon);
    setVariant(safeVariant(icon.variants?.[0] ?? "default"));
    setCopied(null);
    // scroll detail into view on mobile
    requestAnimationFrame(() => {
      if (window.innerWidth < 1024) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function copySvg() {
    if (!svg) return;
    await navigator.clipboard.writeText(svg);
    setCopied("svg");
    setTimeout(() => setCopied(null), 1500);
  }

  async function copyUrl() {
    if (!selected) return;
    await navigator.clipboard.writeText(iconUrl(selected.slug, variant));
    setCopied("url");
    setTimeout(() => setCopied(null), 1500);
  }

  function downloadSvg() {
    if (!svg || !selected) return;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selected.slug}-${variant}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const shown = results.slice(0, visible);
  const activeUrl = selected ? iconUrl(selected.slug, variant) : "";

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px]">
      <div className="min-w-0">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative block flex-1">
            <Icon name="search" size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search icons by name, slug, alias, or category…"
              className="w-full rounded-xl border border-white/12 bg-white/[0.05] py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#B7FF3C]/60 focus:ring-2 focus:ring-[#B7FF3C]/15"
            />
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#050505] px-4 py-3.5 text-sm text-white outline-none focus:border-[#B7FF3C]/60"
            aria-label="Category"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All categories" : c}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 text-xs text-white/45">
          <p>
            {loading ? "Loading registry…" : `${results.length.toLocaleString()} icons${total ? ` · ${total.toLocaleString()} in registry` : ""}`}
          </p>
          <p className="hidden sm:block">Source: <a className="text-[#B7FF3C]/80 hover:text-[#B7FF3C]" href="https://thesvg.org" target="_blank" rel="noreferrer">theSVG.org</a></p>
        </div>

        {error && !loading && icons.length === 0 && (
          <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/[0.06] p-5 text-sm text-red-200">{error}</div>
        )}

        {loading ? (
          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-2xl border border-white/8 bg-white/[0.04]" />
            ))}
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {shown.map((icon) => {
                const active = selected?.slug === icon.slug;
                return (
                  <button
                    key={icon.slug}
                    onClick={() => selectIcon(icon)}
                    className={`group flex flex-col items-center justify-center gap-2 rounded-2xl border p-3 transition ${
                      active
                        ? "border-[#B7FF3C] bg-[#B7FF3C]/12 ring-1 ring-[#B7FF3C]/40"
                        : "border-white/8 bg-white/[0.03] hover:border-white/18 hover:bg-white/[0.06]"
                    }`}
                    title={icon.title}
                  >
                    <span className="flex h-10 w-10 items-center justify-center">
                      <img
                        src={iconUrl(icon.slug, safeVariant(icon.variants?.[0]))}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="max-h-10 max-w-10 object-contain"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.opacity = "0.2";
                        }}
                      />
                    </span>
                    <span className="w-full truncate text-center text-[10px] text-white/55 group-hover:text-white/80">
                      {icon.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {!results.length && !loading && (
              <p className="mt-10 text-center text-sm text-white/45">No icons matched your search.</p>
            )}

            {visible < results.length && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  className="rounded-full border border-white/14 px-6 py-3 text-sm font-medium text-white/80 transition hover:bg-white/[0.06]"
                >
                  Load more ({Math.min(PAGE_SIZE, results.length - visible).toLocaleString()} more)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div ref={detailRef} className="lg:sticky lg:top-24 lg:self-start">
        <div className="glass-strong rounded-[1.75rem] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B7FF3C]">SVG Preview</p>
              <h2 className="mt-2 text-xl font-semibold text-white">{selected ? selected.title : "Select an icon"}</h2>
              {selected && <p className="mt-1 text-xs text-white/40">{selected.slug}</p>}
            </div>
            {selected && (
              <button
                onClick={() => { setSelected(null); setSvg(""); }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/50 hover:text-white"
                aria-label="Close preview"
              >
                <Icon name="x" size={16} />
              </button>
            )}
          </div>

          {selected ? (
            <>
              <div className="mt-5">
                <label className="mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">Variant</label>
                <div className="flex flex-wrap gap-2">
                  {(selected.variants?.length ? selected.variants : ["default"]).map((v) => (
                    <button
                      key={v}
                      onClick={() => setVariant(safeVariant(v))}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        variant === safeVariant(v)
                          ? "bg-[#B7FF3C] text-[#050505]"
                          : "border border-white/10 bg-white/[0.04] text-white/65 hover:text-white"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex min-h-[220px] items-center justify-center rounded-2xl border border-white/8 bg-[linear-gradient(45deg,rgba(255,255,255,0.03)_25%,transparent_25%,transparent_75%,rgba(255,255,255,0.03)_75%),linear-gradient(45deg,rgba(255,255,255,0.03)_25%,transparent_25%,transparent_75%,rgba(255,255,255,0.03)_75%)] bg-[length:24px_24px] bg-[position:0_0,12px_12px] p-8">
                {svgLoading ? (
                  <p className="text-sm text-white/45">Fetching SVG…</p>
                ) : svg ? (
                  <div
                    className="h-28 w-28 [&>svg]:h-full [&>svg]:w-full [&>svg]:max-h-full [&>svg]:max-w-full"
                    // SVG is sanitized with DOMPurify before rendering.
                    dangerouslySetInnerHTML={{ __html: svg }}
                  />
                ) : (
                  <img src={activeUrl} alt={selected.title} className="max-h-28 max-w-28 object-contain" />
                )}
              </div>

              {error && <p className="mt-3 text-xs text-red-300">{error}</p>}

              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  onClick={downloadSvg}
                  disabled={!svg}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B7FF3C] px-4 py-3 text-sm font-semibold text-[#050505] transition hover:bg-[#D4FF7A] disabled:opacity-50"
                >
                  <Icon name="download" size={15} /> Download
                </button>
                <button
                  onClick={copySvg}
                  disabled={!svg}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.08] disabled:opacity-50"
                >
                  {copied === "svg" ? <Icon name="check" size={15} className="text-[#16A37A]" /> : <Icon name="copy" size={15} />}
                  {copied === "svg" ? "Copied" : "Copy SVG"}
                </button>
              </div>

              <button
                onClick={copyUrl}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-medium text-white/65 transition hover:bg-white/[0.04] hover:text-white"
              >
                {copied === "url" ? <Icon name="check" size={14} className="text-[#16A37A]" /> : <Icon name="copy" size={14} />}
                {copied === "url" ? "CDN URL copied" : "Copy CDN URL"}
              </button>

              <div className="mt-5 space-y-2 border-t border-white/8 pt-5 text-xs text-white/50">
                <div className="flex justify-between gap-4"><span>Categories</span><span className="text-right text-white/70">{selected.categories?.join(", ") || "—"}</span></div>
                <div className="flex justify-between gap-4"><span>License</span><span className="text-white/70">See theSVG</span></div>
                {selected.url && (
                  <a href={selected.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#B7FF3C]/80 hover:text-[#B7FF3C]">
                    Brand website <Icon name="external-link" size={12} />
                  </a>
                )}
              </div>
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-white/12 p-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-white/30">
                <Icon name="search" size={22} />
              </div>
              <p className="mt-4 text-sm text-white/60">Search and pick an icon to preview, copy, or download real SVGs.</p>
              <p className="mt-2 text-xs text-white/35">Powered by the real theSVG registry and CDN.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
