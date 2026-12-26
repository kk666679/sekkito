import { Icon } from "@/components/icons/Icon";
import Link from "next/link";

import type { SVGProps } from "react";

function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5Zm4.25 4a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Zm0 1.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Zm5.2-3.55a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z" />
    </svg>
  );
}

function LinkedInIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

const cols = [
  {
    title: "Syarikat",
    links: [
      { label: "About SEK KITO", href: "/#about" },
      { label: "Cara ia berfungsi", href: "/#ecosystem" },
      { label: "Perniagaan", href: "/#business" },
      { label: "Contact", href: "mailto:hello@sekkito.com" },
    ],
  },
  {
    title: "Perkhidmatan",
    links: [
      { label: "Pasaran beli-belah", href: "/local/" },
      { label: "Perjalanan", href: "/ride/" },
      { label: "Tempahan", href: "/stay/" },
      { label: "Teroka", href: "/explore/" },
    ],
  },
  {
    title: "Rakan Kongsi",
    links: [
      { label: "Jadi penjual", href: "/#partner" },
      { label: "Jadi pemandu", href: "/#partner" },
      { label: "Jadi penyedia perkhidmatan", href: "/#partner" },
      { label: "Bekerjasama dengan SEKKITO", href: "/#partner" },
    ],
  },
  {
    title: "Sokongan & Unandg-unandg",
    links: [
      { label: "Pusat bantuan", href: "mailto:support@sekkito.com" },
      { label: "Dasar privasi", href: "/privacy/" },
      { label: "Terma & syarat", href: "/terms/" },
      { label: "Peneroka ikon SVG", href: "/icons/" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-white/8 bg-[#050505] px-6 pb-28 pt-16 md:px-10 md:pb-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-8 w-8 items-center justify-center">
                <span className="absolute inset-0 rounded-full border border-[#B7FF3C]/60" />
                <span className="absolute h-2 w-2 rounded-full bg-[#B7FF3C]" />
                <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#B7FF3C]" />
                <span className="absolute bottom-0.5 -left-0.5 h-1.5 w-1.5 rounded-full bg-[#B7FF3C]" />
                <span className="absolute -right-0.5 bottom-1 h-1.5 w-1.5 rounded-full bg-[#16A37A]" />
              </span>
              <span className="text-[1.1rem] font-bold tracking-[0.22em] text-white">SEK KITO</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/58">
              Ekosistem gaya hidup digital Malaysia yang menghubungkan perdagangan, mobiliti and pengalaman tempahan dalam satu platform.
            </p>
            <p className="mt-6 space-y-2 text-sm text-white/42">
              <span className="flex items-center gap-2">
                <Icon name="map-pin" size={14} className="text-white/35" aria-hidden="true" />
                Kuala Lumpur, Malaysia
              </span>
              <a className="flex items-center gap-2 transition hover:text-white/70" href="mailto:hello@sekkito.com">
                <Icon name="mail" size={14} className="text-white/35" aria-hidden="true" />
                hello@sekkito.com
              </a>
            </p>
            <div className="mt-6 flex gap-3">
              {[
                { href: "https://x.com/sekkito", name: "X", Icon: XIcon },
                { href: "https://instagram.com/sekkito", name: "Instagram", Icon: InstagramIcon },
                { href: "https://linkedin.com/company/sekkito", name: "LinkedIn", Icon: LinkedInIcon },
              ].map(({ href, name, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:border-white/25 hover:text-white"
                  aria-label={name}
                  title={name}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {cols.map((c) => (
              <div key={c.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/72">{c.title}</p>
                <ul className="mt-4 space-y-3">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="group inline-flex items-center gap-1.5 text-sm text-white/52 transition hover:text-white/88">
                        <span>{l.label}</span>
                        <Icon name="arrow-up-right" size={12} className="opacity-0 transition group-hover:opacity-60" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/8 pt-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs text-white/38">© {new Date().getFullYear()} SEK KITO. Hak cipta terpelihara.</p>
            <p className="max-w-3xl text-[11px] leading-relaxed text-white/30">
              SEK KITO ialah jenama platform digital. Ciri, ketersediaan and perkongsian yang dipaparkan di laman web ini mungkin tertakluk kepada pelancaran berperingkat, proses pendaftaran and keperluan tempatan yang berkenaan. Rakan pembayaran, pensijilan and integrasi hanya dipaparkan apabila disahkan.
            </p>
          </div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/28">Beli · Perjalanan · Tempah</p>
        </div>
      </div>
    </footer>
  );
}
