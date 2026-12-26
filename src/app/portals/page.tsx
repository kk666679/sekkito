import Link from "next/link";
import { Icon } from "@/components/icons/Icon";

const portals = [
  {
    href: "/account/",
    title: "Pelanggan portal",
    desc: "Orders, bookings, rides, and saved places in one personal dashboard.",
    icon: "user-round",
    color: "#B7FF3C",
    points: ["Track orders & deliveries", "Manage bookings", "Ride history & wallet"],
  },
  {
    href: "/vendor/",
    title: "Vendor portal",
    desc: "Storefront operations for merchants selling local products on Sekkito.",
    icon: "store",
    color: "#B7FF3C",
    points: ["Product & inventory", "Order fulfillment", "Sales performance"],
  },
  {
    href: "/provider/",
    title: "Penyedia portal",
    desc: "Untuk pemandu and service providers handling trips and service requests.",
    icon: "car",
    color: "#16A37A",
    points: ["Live trip requests", "Earnings & payouts", "Verification status"],
  },
  {
    href: "/admin/",
    title: "Admin portal",
    desc: "Operations console for verification, listings, and ecosystem health.",
    icon: "shield",
    color: "#A78BFA",
    points: ["Verification queue", "Users & listings", "Platform activity"],
  },
];

export default function PortalsPage() {
  return (
    <main className="min-h-screen bg-[#050505] px-6 py-16 text-white">
      <div className="mx-auto max-w-6xl">
        <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
          <span className="h-px w-6 bg-[#B7FF3C]" />
          Sekkito Portals
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          One ecosystem.
          <span className="block text-white/60">A dedicated dashboard for every role.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/60">
          Sekkito separates the experience for customers, vendors, providers, and administrators — so each person gets the tools and signal that matter to them.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {portals.map((p) => {
            return (
              <Link
                key={p.href}
                href={p.href}
                className="group rounded-2xl border border-white/8 bg-white/[0.035] p-6 transition hover:border-white/16 hover:bg-white/[0.055]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ backgroundColor: `${p.color}18`, color: p.color }}>
                    <Icon name={p.icon} size={22} aria-hidden="true" />
                  </div>
                  <Icon name="arrow-right" size={18} className="text-white/25 transition group-hover:translate-x-1 group-hover:text-white/70" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-xl font-semibold text-white">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/58">{p.desc}</p>
                <ul className="mt-5 space-y-2">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2 text-sm text-white/72">
                      <span className="h-1 w-1 rounded-full" style={{ backgroundColor: p.color }} />
                      {pt}
                    </li>
                  ))}
                </ul>
              </Link>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4 rounded-2xl border border-white/8 bg-white/[0.02] p-5 text-sm text-white/60">
          <Icon name="building-2" size={16} className="text-white/40" aria-hidden="true" />
          <span>Built for the Pantai Timur ECRL corridor — Kelantan, Terengganu, Pahang.</span>
          <Link href="/explore/" className="ml-auto inline-flex items-center gap-1 font-medium text-[#B7FF3C] hover:underline">
            Explore the map <Icon name="arrow-right" size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  );
}
