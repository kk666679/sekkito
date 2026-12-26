import Link from "next/link";
import type { ListingDTO } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardPenerangan, CardTitle } from "@/components/ui/card";

const kindStyle: Record<ListingDTO["kind"], string> = {
  OPPORTUNITY: "border-violet-400/20 bg-violet-400/10 text-violet-300",
  PRODUCT: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  STAY: "border-sky-400/20 bg-sky-400/10 text-sky-300",
  RIDE: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  FOOD: "border-orange-400/20 bg-orange-400/10 text-orange-300",
  TRAVEL: "border-teal-400/20 bg-teal-400/10 text-teal-300",
};
const kindLabel: Record<ListingDTO["kind"], string> = {
  OPPORTUNITY: "EOSB",
  PRODUCT: "Produk",
  STAY: "Inap",
  RIDE: "Ride",
  FOOD: "Makan",
  TRAVEL: "Tempat",
};

function ago(iso: string | null) {
  if (!iso) return null;
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (d === 0) return "Disemak hari ini";
  if (d === 1) return "Disemak semalam";
  return `Disemak ${d} hari lalu`;
}

export function ListingCard({ item }: { item: ListingDTO }) {
  const external = /^https?:\/\//.test(item.href);
  const body = (
    <Card className="h-full transition-colors hover:border-primary/35">
      <CardContent>
      <div className="mb-2 flex items-center gap-2">
        <Badge variant="outline" className={kindStyle[item.kind]}>
          {kindLabel[item.kind]}
        </Badge>
        {item.verified && (
          <Badge variant="secondary" className="text-[10px]">
            ✓ {ago(item.lastVerifiedAt) ?? "Disahkan"}
          </Badge>
        )}
      </div>
      <CardTitle className="truncate text-base">{item.title}</CardTitle>
      <CardPenerangan className="mt-1 truncate">{item.subtitle}</CardPenerangan>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
        <p className="text-sm font-semibold">
          {item.priceMyr != null
            ? `RM${item.priceMyr}${item.unit ? ` / ${item.unit}` : ""}`
            : "—"}
        </p>
        <span className="text-xs text-muted-foreground">{item.state}</span>
      </div>
      </CardContent>
    </Card>
  );
  const linkClass = "group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  if (external) {
    return (
      <a href={item.href} target="_blank" rel="noreferrer" className={linkClass}>
        {body}
      </a>
    );
  }
  return (
    <Link href={item.href} className={linkClass}>
      {body}
    </Link>
  );
}
