import { ICONS } from "./icon-data";
import { useId } from "react";

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName | (string & {});
  size?: number | string;
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
  "aria-label"?: string;
  title?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
};

function uniquifyIds(svg: string, prefix: string): string {
  return svg
    .replace(/id="([^"]+)"/g, `id="${prefix}$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${prefix}$1)`);
}

export function Icon({ name, size = 20, className, "aria-hidden": ariaHidden, "aria-label": ariaLabel, title, strokeWidth, style }: Props) {
  const id = useId();
  const raw = ICONS[name as string];
  if (!raw) return null;
  const prefix = `i${id.replace(/[^A-Za-z0-9_-]/g, "")}_`;
  let svg = uniquifyIds(raw, prefix);
  // apply size
  const s = typeof size === "number" ? String(size) : size;
  svg = svg.replace(/width="[^"]*"/, `width="${s}"`).replace(/height="[^"]*"/, `height="${s}"`);
  if (strokeWidth !== undefined) {
    svg = svg.replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`);
  }
  // inject class/aria/style attrs on root <svg ...>
  const attrs: string[] = [];
  if (className) attrs.push(`class="${className}"`);
  if (ariaHidden !== undefined) attrs.push(`aria-hidden="${ariaHidden}"`);
  if (ariaLabel) attrs.push(`aria-label="${ariaLabel}" role="img"`);
  else if (ariaHidden === true || ariaHidden === "true") attrs.push(`role="presentation"`);
  if (!ariaLabel && ariaHidden === undefined) attrs.push('aria-hidden="true"');
  if (title) {
    // insert title after opening svg tag
    svg = svg.replace(/<svg([^>]*)>/, `<svg$1><title>${title}</title>`);
  }
  if (attrs.length) {
    svg = svg.replace("<svg", `<svg ${attrs.join(" ")}`);
  }
  if (style) {
    const styleStr = Object.entries(style).map(([k,v]) => `${k.replace(/[A-Z]/g, m=>`-${m.toLowerCase()}`)}:${v}`).join(";");
    svg = svg.replace("<svg", `<svg style="${styleStr}"`);
  }
  return <span className="inline-flex shrink-0 items-center justify-center" dangerouslySetInnerHTML={{ __html: svg }} />;
}
