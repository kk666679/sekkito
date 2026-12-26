"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/icons/Icon";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { formatMyr } from "@/lib/money";
import { postOrQueue } from "@/lib/api";
import { toggleWishlist } from "@/lib/wishlist";

export type ProductCardVariant = {
  id: string;
  name: string;
  price: number; // sen
  stock: number;
};

export type ProductCardProduct = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  imageAlt: string | null;
  compareHarga: number | null; // sen
  variants: ProductCardVariant[];
  trackStok: boolean;
};

export function ProductCard({
  product,
  initialBookmarked = false,
  onAdded,
}: {
  product: ProductCardProduct;
  initialBookmarked?: boolean;
  onAdded?: (result: "online" | "queued") => void;
}) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState<"online" | "queued" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const variant = product.variants[variantIdx];
  const price = variant?.price;
  const showStrike =
    price != null &&
    product.compareHarga != null &&
    product.compareHarga > price;
  const outOfStok =
    product.trackStok && variant != null ? variant.stock <= 0 : false;

  async function handleBookmark() {
    if (savingBookmark) return;
    const previous = bookmarked;
    const next = !previous;
    setBookmarked(next);
    setSavingBookmark(true);
    setError(null);
    setAdded(null);

    try {
      await toggleWishlist(product.id, next);
    } catch {
      setBookmarked(previous);
      setError("Tidak dapat mengemas kini senarai simpanan. Cuba lagi.");
    } finally {
      setSavingBookmark(false);
    }
  }

  async function handleAddKeCart() {
    if (!variant || outOfStok || adding) return;
    setAdding(true);
    setAdded(null);
    setError(null);

    try {
      const { queued, ok } = await postOrQueue("/api/cart/items", {
        productId: product.id,
        variantId: variant.id,
        qty: 1,
      });
      if (!ok) {
        setError("Produk tidak dapat ditambah ke troli. Cuba lagi.");
        return;
      }

      const outcome = queued ? "queued" : "online";
      setAdded(outcome);
      onAdded?.(outcome);
    } catch {
      setError("Produk tidak dapat ditambah ke troli. Cuba lagi.");
    } finally {
      setAdding(false);
    }
  }

  return (
    <Card className="not-prose group relative flex h-full w-full flex-col gap-0 overflow-hidden rounded-2xl border-border p-0 shadow-none transition-shadow hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.imageAlt ?? product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 flex items-center justify-center bg-muted"
          >
            <Icon
              name="package"
              className="size-10 text-muted-foreground/50"
              aria-hidden
            />
          </div>
        )}

        {(outOfStok || showStrike) && (
          <div className="absolute left-3 top-3">
            <Badge
              variant={outOfStok ? "destructive" : "secondary"}
              className={cn(
                "shadow-sm backdrop-blur",
                outOfStok
                  ? "bg-destructive/10 text-destructive"
                  : "bg-background/90 text-foreground"
              )}
            >
              {outOfStok ? "Stok habis" : "Promosi"}
            </Badge>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={
            bookmarked ? "Buang daripada senarai simpanan" : "Simpan produk"
          }
          aria-pressed={bookmarked}
          aria-busy={savingBookmark}
          disabled={savingBookmark}
          className="absolute right-3 top-3 rounded-full border-border bg-background/90 shadow-sm backdrop-blur"
          onClick={handleBookmark}
        >
          <Icon
            name="bookmark"
            className={cn(
              "size-4 transition-colors",
              bookmarked ? "fill-current text-primary" : "text-foreground"
            )}
            aria-hidden
          />
        </Button>
      </div>

      <CardHeader className="gap-2 px-3 py-4 sm:px-4">
        <CardTitle className="min-h-10 text-center text-base font-semibold leading-snug">
          <h3 className="line-clamp-2">
            <Link
              href={`/product/${product.slug}`}
              className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {product.name}
            </Link>
          </h3>
        </CardTitle>

        <div className="text-center">
          <p className="text-xl font-semibold tabular-nums sm:text-2xl">
            {price != null ? (
              <span
                key={variantIdx}
                className="inline-block animate-in fade-in slide-in-from-top-2 duration-200 motion-reduce:animate-none"
              >
                {formatMyr(price)}
              </span>
            ) : (
              <span className="text-base text-muted-foreground">
                Tidak tersedia
              </span>
            )}
          </p>
          {showStrike && product.compareHarga != null && (
            <p className="text-xs text-muted-foreground line-through tabular-nums">
              {formatMyr(product.compareHarga)}
            </p>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3 px-3 pb-4 pt-0 sm:px-4">
        {product.variants.length > 1 && (
          <fieldset>
            <legend className="mb-2 w-full text-center text-xs text-muted-foreground">
              Pilih variasi
            </legend>
            <div className="flex flex-wrap justify-center gap-2">
              {product.variants.map((item, index) => {
                const variantOut =
                  product.trackStok && item.stock <= 0;
                const selected = index === variantIdx;

                return (
                  <Button
                    key={item.id}
                    type="button"
                    variant={selected ? "secondary" : "outline"}
                    size="sm"
                    aria-pressed={selected}
                    disabled={variantOut}
                    onClick={() => {
                      setVariantIdx(index);
                      setAdded(null);
                      setError(null);
                    }}
                    className={cn(
                      "min-h-11 rounded-full px-3",
                      selected &&
                        "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
                      variantOut && "line-through"
                    )}
                  >
                    {item.name}
                  </Button>
                );
              })}
            </div>
          </fieldset>
        )}

        <CardFooter className="mt-auto flex-col items-stretch gap-2 border-0 bg-transparent p-0">
          <Button
            type="button"
            size="lg"
            className="h-11 w-full rounded-full"
            disabled={!variant || outOfStok || adding}
            aria-busy={adding}
            onClick={handleAddKeCart}
          >
            {adding ? (
              <>
                <Spinner aria-hidden="true" />
                Menambah…
              </>
            ) : outOfStok ? (
              "Stok habis"
            ) : !variant ? (
              "Tidak tersedia"
            ) : (
              <>
                <Icon name="plus" className="size-4" aria-hidden />
                Add ke troli
              </>
            )}
          </Button>

          {added === "online" && (
            <p
              role="status"
              className="text-center text-xs text-emerald-700 dark:text-emerald-400"
            >
              Ditambah ke troli
            </p>
          )}
          {added === "queued" && (
            <p
              role="status"
              className="text-center text-xs text-amber-700 dark:text-amber-400"
            >
              Akan dihantar bila ada isyarat
            </p>
          )}
          {error && (
            <Alert variant="destructive" className="px-2 py-1.5 text-xs">
              {error}
            </Alert>
          )}
        </CardFooter>
      </CardContent>
    </Card>
  );
}
