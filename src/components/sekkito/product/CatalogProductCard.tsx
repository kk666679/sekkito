import { Icon } from "@/components/icons/Icon";
import Link from "next/link";
import Image from "next/image";

import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CatalogProduct } from "@/lib/directory-products";

export function CatalogProductCard({
  product,
  onBook,
}: {
  product: CatalogProduct;
  onBook?: (product: CatalogProduct) => void;
}) {
  return (
    <Card className="not-prose group relative w-full overflow-hidden rounded-2xl border-border p-0 shadow-none">
      <CardContent className="p-0">
        <div className="relative aspect-square bg-muted">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover"
              unoptimized
            />
          ) : (
            <div aria-hidden className="absolute inset-0 bg-muted" />
          )}
          <div className="absolute left-3 top-3 flex gap-2">
            <span className="rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-foreground shadow-sm">
              {product.categoryLabel}
            </span>
            {product.hiddenGem && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-800 shadow-sm">
                <Icon name="sparkles" size={10} aria-hidden="true" />
                Gem
              </span>
            )}
          </div>
        </div>

        <div className="p-4">
          <div className="mb-4 text-center">
            <Link
              href={`/local/detail/?slug=${encodeURIComponent(product.slug)}`}
              className="text-lg font-medium leading-tight hover:underline"
            >
              {product.name}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">{product.typeLabel}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {product.priceLabel ?? "Lihat maklumat"}
            </p>
            <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Icon name="map-pin" size={12} aria-hidden="true" />
              {product.stationName}
            </p>
          </div>

          {onBook ? (
            <div className="space-y-2">
              <Button
                type="button"
                size="lg"
                className="w-full rounded-full"
                onClick={() => onBook(product)}
              >
                <Icon name="calendar-days" aria-hidden="true" />
                Tempah (demo)
              </Button>
              <a
                href={product.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-1 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Lihat sumber ECRL
                <Icon name="external-link" size={12} aria-hidden="true" />
              </a>
            </div>
          ) : (
            <Link
              href={`/local/detail/?slug=${encodeURIComponent(product.slug)}`}
              className={cn(buttonVariants({ size: "lg" }), "w-full rounded-full")}
            >
              Lihat
              <Icon name="external-link" className="ml-1 size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
