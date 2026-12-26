"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";
import type { PortalNavItem } from "@/lib/portal-data";

const iconMap = {
  overview: "layout-dashboard",
  orders: "package",
  bookings: "calendar-hari",
  rides: "car",
  saved: "heart",
  products: "shopping-bag",
  earnings: "wallet",
  messages: "message-square",
  settings: "settings",
  verification: "shield-check",
  users: "users",
  listings: "store",
} as const;

export type PortalShellProps = {
  roleLabel: string;
  roleColor: string;
  title: string;
  subtitle: string;
  userName: string;
  userMeta: string;
  nav: PortalNavItem[];
  actions?: ReactNode;
  children: ReactNode;
};

export function PortalShell({
  roleLabel,
  roleColor,
  title,
  subtitle,
  userName,
  userMeta,
  nav,
  actions,
  children,
}: PortalShellProps) {
  return (
    <main className="min-h-screen bg-[#050505] text-[#F7F9FC]">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 border-b border-white/8 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/45">
              <span className="h-px w-6" style={{ backgroundColor: roleColor }} />
              Sekkito {roleLabel} Portal
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-white/60">{subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/4 px-4 py-2.5 text-sm text-white/45 md:flex">
              <Icon name="search" size={15} aria-hidden="true" />
              <span>Search apa-apa…</span>
            </div>
            <button
              type="button"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/4 text-white/70 transition hover:bg-white/8 hover:text-white"
              aria-label="Notification"
            >
              <Icon name="bell" size={17} aria-hidden="true" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full" style={{ backgroundColor: roleColor }} />
            </button>
            {actions}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="flex flex-col rounded-2xl border border-white/8 bg-white/[0.03] p-4">
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-[#050505]"
                style={{ backgroundColor: roleColor }}
              >
                {userName.split(" ").map((p) => p[0]).slice(0, 2).join("")}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{userName}</p>
                <p className="truncate text-xs text-white/50">{userMeta}</p>
              </div>
            </div>

            <nav className="space-y-1" aria-label={`Navigasi ${roleLabel}`}>
              {nav.map((item) => {
                const iconName = iconMap[item.icon];
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                      item.active
                        ? "bg-white/10 text-white"
                        : "text-white/62 hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    <Icon name={iconName} size={17} className={item.active ? "text-white" : "text-white/50 group-hover:text-white/80"} aria-hidden="true" />
                    <span className="flex-1">{item.label}</span>
                    {item.active && <Icon name="chevron-right" size={14} className="text-white/40" aria-hidden="true" />}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 rounded-xl border border-white/8 bg-gradient-to-br from-white/[0.05] to-transparent p-4">
              <p className="flex items-center gap-2 text-sm font-medium text-white">
                <Icon name="chart-bar" size={15} style={{ color: roleColor }} aria-hidden="true" />
                Nadi Pantai Timur
              </p>
              <p className="mt-2 text-xs leading-relaxed text-white/52">
                Aktiviti anda di sepanjang koridor ECRL disegerakkan and sedia untuk akses luar talian.
              </p>
            </div>

            <div className="mt-auto pt-6">
              <Link
                href="/"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/55 transition hover:bg-white/[0.05] hover:text-white"
              >
                <Icon name="log-out" size={17} aria-hidden="true" />
                Back ke laman utama
              </Link>
            </div>
          </aside>

          <div className="min-w-0 space-y-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
