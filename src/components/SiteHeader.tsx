"use client";
import { Icon } from "@/components/icons/Icon";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetPenerangan,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const links = [
  { href: "/local/", label: "Beli-belah" },
  { href: "/ride/", label: "Perjalanan" },
  { href: "/stay/", label: "Tempahan" },
  { href: "/ecrl/", label: "ECRL" },
  { href: "/biz/", label: "Perniagaan" },
  { href: "/#about", label: "About" },
  { href: "/account/", label: "Pelanggan" },
  { href: "/vendor/", label: "Vendor" },
  { href: "/provider/", label: "Penyedia" },
  { href: "/admin/", label: "Admin" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onResize = () => { if (window.innerWidth >= 768) setOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top,0px)] transition-all duration-300 ${
        scrolled ? "bg-[#050505]/82 backdrop-blur-xl border-b border-white/8" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4 md:px-10">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Laman utama SEKKITO">
          <span className="relative flex h-8 w-8 items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-[#B7FF3C]/60" />
            <span className="absolute h-2 w-2 rounded-full bg-[#B7FF3C]" />
            <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#B7FF3C]" />
            <span className="absolute bottom-0.5 -left-0.5 h-1.5 w-1.5 rounded-full bg-[#B7FF3C]" />
            <span className="absolute -right-0.5 bottom-1 h-1.5 w-1.5 rounded-full bg-[#16A37A]" />
          </span>
          <span className="text-[1.1rem] font-bold tracking-[0.22em] text-white">SEK KITO</span>
        </Link>

        <nav className="hidden items-center gap-4 lg:flex" aria-label="Navigasi utama">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-xs font-medium tracking-wide text-white/68 transition hover:text-white xl:text-[13px]"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#partner"
            className="hidden rounded-full bg-[#B7FF3C] px-5 py-2.5 text-[13px] font-semibold text-[#050505] transition hover:bg-[#D4FF7A] md:inline-flex"
          >
            Mula Sekarang
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-lg"
                  className="rounded-full border-white/12 bg-transparent text-white hover:bg-white/10 md:hidden"
                  aria-label={open ? "Tutup menu" : "Buka menu"}
                />
              }
            >
              {open ? <Icon name="x" size={18} /> : <Icon name="menu" size={18} />}
            </SheetTrigger>
            <SheetContent
              side="right"
              className="border-white/10 bg-[#050505] text-white"
            >
              <SheetHeader className="sr-only">
                <SheetTitle>Navigasi SEKKITO</SheetTitle>
                <SheetPenerangan>Pautan ke bahagian utama SEKKITO.</SheetPenerangan>
              </SheetHeader>
              <nav className="flex flex-col gap-2 px-4 pb-6" aria-label="Mudah alih">
                {links.map((l) => (
                  <SheetClose
                    key={l.href}
                    nativeButton={false}
                    render={
                      <Link
                        href={l.href}
                        className="rounded-lg px-3 py-3 text-sm font-medium text-white/80 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B7FF3C]"
                      />
                    }
                  >
                    {l.label}
                  </SheetClose>
                ))}
                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      href="/#partner"
                      className="mt-2 inline-flex justify-center rounded-full bg-[#B7FF3C] px-5 py-3 text-sm font-semibold text-[#050505] transition hover:bg-[#D4FF7A]"
                    />
                  }
                >
                  Mula Sekarang
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
