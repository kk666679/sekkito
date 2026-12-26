"use client";
import { Icon } from "@/components/icons/Icon";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/explore/", label: "Teroka", icon: "map" },
  { href: "/local/", label: "Beli", icon: "shopping-bag" },
  { href: "/stay/", label: "Tempah", icon: "bed-double" },
  { href: "/ride/", label: "Perjalanan", icon: "car" },
];

export function BottomNav() {
  const pathname = usePathname() ?? "/";
  if (pathname === "/") return null;
  return (
    <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-50 flex justify-around border-t border-white/10 bg-background/90 px-2 pt-2 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] backdrop-blur-xl md:hidden">
      {tabs.map((t) => {
        const active = t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-11 min-w-[64px] flex-col gap-1 rounded-xl px-2 py-1.5 text-[11px]",
              active ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon name={t.icon} size={18} strokeWidth={1.8} aria-hidden="true" />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
