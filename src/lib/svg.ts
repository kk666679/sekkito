export type SVGIcon = {
  slug: string;
  title: string;
  aliases?: string[];
  categories?: string[];
  variants?: string[];
  hex?: string;
  url?: string | null;
};

export type SVGRegistry = {
  total: number;
  icons: SVGIcon[];
};

const REGISTRY_URL = "https://thesvg.org/api/registry.json";
const ICON_BASE = "https://thesvg.org/icons";
const ALLOWED_VARIANTS = new Set([
  "default",
  "mono",
  "light",
  "dark",
  "wordmark",
  "wordmarkLight",
  "wordmarkDark",
  "color",
]);

export function safeVariant(v: string | undefined): string {
  if (v && ALLOWED_VARIANTS.has(v)) return v;
  return "default";
}

export function iconUrl(slug: string, variant = "default"): string {
  const s = /^[a-z0-9-]+$/.test(slug) ? slug : "";
  const v = safeVariant(variant);
  return `${ICON_BASE}/${encodeURIComponent(s)}/${encodeURIComponent(v)}.svg`;
}

let registryPromise: Promise<SVGRegistry> | null = null;

export async function fetchRegistry(): Promise<SVGRegistry> {
  if (!registryPromise) {
    registryPromise = fetch(REGISTRY_URL)
      .then((r) => {
        if (!r.ok) throw new Error("Registry unavailable");
        return r.json() as Promise<SVGRegistry>;
      })
      .catch((e) => {
        registryPromise = null;
        throw e;
      });
  }
  return registryPromise;
}

export async function fetchSvgMarkup(slug: string, variant = "default"): Promise<string> {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Invalid SVG identifier");
  const v = safeVariant(variant);
  const res = await fetch(iconUrl(slug, v));
  if (!res.ok) throw new Error("SVG not found");
  const text = await res.text();
  if (text.length > 500_000 || !/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(text)) {
    throw new Error("Invalid SVG");
  }
  return sanitizeSvg(text);
}

function sanitizeSvg(svg: string): string {
  // Basic hardening: strip scripts/foreignObject/event handlers/external refs.
  // DOMPurify is applied on the client in the component for defense-in-depth.
  return svg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "");
}
