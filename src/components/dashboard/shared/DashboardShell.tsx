"use client";

import * as React from "react";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";
import type { DashboardNavItem, DashboardUser } from "../types";

import * as AvatarUI from "@/components/ui/avatar";
import * as BadgeUI from "@/components/ui/badge";
import * as BreadcrumbUI from "@/components/ui/breadcrumb";
import * as ButtonUI from "@/components/ui/button";
import * as CommandUI from "@/components/ui/command";
import * as DropdownUI from "@/components/ui/dropdown-menu";
import * as InputUI from "@/components/ui/input";
import * as PopoverUI from "@/components/ui/popover";
import * as ScrollAreaUI from "@/components/ui/scroll-area";
import * as SeparatorUI from "@/components/ui/separator";
import * as SheetUI from "@/components/ui/sheet";
import * as TooltipUI from "@/components/ui/tooltip";

export type DashboardShellProps = {
  roleLabel: string;
  roleColor: string;
  title: string;
  subtitle?: string;
  user: DashboardUser;
  nav: DashboardNavItem[];
  breadcrumbs?: { label: string; href?: string }[];
  actions?: React.ReactNode;
  notifications?: { id: string; title: string; description?: string; time?: string }[];
  children: React.ReactNode;
};

export function DashboardShell({
  roleLabel,
  roleColor,
  title,
  subtitle,
  user,
  nav,
  breadcrumbs,
  actions,
  notifications = [],
  children,
}: DashboardShellProps) {
  const [commandOpen, setCommandOpen] = React.useState(false);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <TooltipUI.KeoltipPenyedia delay={200}>
      <main className="min-h-screen bg-[#050505] text-[#F7F9FC]">
        <div className="mx-auto flex min-h-screen max-w-[1680px]">
          <aside className="hidden w-72 shrink-0 border-r border-white/8 bg-white/[0.02] px-4 py-6 lg:flex lg:flex-col">
            <div className="mb-6 flex items-center gap-3 px-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-[#050505]"
                style={{ backgroundColor: roleColor }}
              >
                {roleLabel.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">Sekkito</p>
                <p className="truncate text-xs text-white/45">{roleLabel} Console</p>
              </div>
            </div>

            <ScrollAreaUI.ScrollArea className="flex-1">
              <nav className="space-y-1 pr-2" aria-label={`${roleLabel} navigation`}>
                {nav.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                      item.active
                        ? "bg-white/10 text-white"
                        : "text-white/62 hover:bg-white/[0.05] hover:text-white"
                    )}
                  >
                    {item.icon ? <Icon name={item.icon} size={17} className="text-white/50 group-hover:text-white/80" aria-hidden="true" /> : null}
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge ? (
                      <BadgeUI.Badge variant="secondary" className="h-5 min-w-5 px-1.5 text-[10px]">
                        {item.badge}
                      </BadgeUI.Badge>
                    ) : null}
                  </Link>
                ))}
              </nav>
            </ScrollAreaUI.ScrollArea>

            <SeparatorUI.Separator className="my-4 bg-white/8" />
            <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
              <p className="text-xs font-medium text-white">Workspace</p>
              <p className="mt-1 text-[11px] text-white/45">East Coast corridor · Live</p>
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 border-b border-white/8 bg-[#050505]/85 backdrop-blur">
              <div className="flex flex-col gap-3 px-4 py-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <SheetUI.Sheet>
                    <SheetUI.SheetTrigger className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/4 text-white/70 transition hover:bg-white/8 hover:text-white lg:hidden">
                      <Icon name="menu" size={18} aria-hidden="true" />
                    </SheetUI.SheetTrigger>
                      <SheetUI.SheetContent side="left" className="w-72 border-white/8 bg-[#0a0a0a] p-4">
                        <div className="mb-6 flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-[#050505]" style={{ backgroundColor: roleColor }}>
                            {roleLabel.slice(0, 2).toUpperCase()}
                          </div>
                          <p className="text-sm font-semibold text-white">{roleLabel} Console</p>
                        </div>
                        <ScrollAreaUI.ScrollArea className="h-[calc(100vh-8rem)]">
                          <nav className="space-y-1">
                            {nav.map((item) => (
                              <Link key={item.id} href={item.href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white">
                                {item.icon ? <Icon name={item.icon} size={16} aria-hidden="true" /> : null}
                                <span className="flex-1">{item.label}</span>
                              </Link>
                            ))}
                          </nav>
                        </ScrollAreaUI.ScrollArea>
                      </SheetUI.SheetContent>
                    </SheetUI.Sheet>

                    <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/4 px-4 py-2 text-sm text-white/45 md:flex">
                      <Icon name="search" size={15} aria-hidden="true" />
                      <button type="button" onClick={() => setCommandOpen(true)} className="bg-transparent text-white/45 outline-none">
                        Search anything… <KbdPlaceholder />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {actions}

                    <PopoverUI.Popover>
                    <PopoverUI.PopoverTrigger className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/4 text-white/70 transition hover:bg-white/8 hover:text-white">
                      <Icon name="bell" size={17} aria-hidden="true" />
                      {notifications.length > 0 ? (
                        <span className="absolute right-2 top-2 h-2 w-2 rounded-full" style={{ backgroundColor: roleColor }} />
                      ) : null}
                    </PopoverUI.PopoverTrigger>
                      <PopoverUI.PopoverContent className="w-80 border-white/10 bg-[#0f0f0f] text-white">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-sm font-semibold">Notifications</p>
                          <BadgeUI.Badge variant="outline" className="text-[10px]">{notifications.length}</BadgeUI.Badge>
                        </div>
                        <ScrollAreaUI.ScrollArea className="max-h-72">
                          <div className="space-y-2 pr-2">
                            {notifications.length === 0 ? (
                              <p className="text-xs text-white/45">No new notifications.</p>
                            ) : (
                              notifications.map((n) => (
                                <div key={n.id} className="rounded-lg border border-white/8 bg-white/[0.02] p-3">
                                  <p className="text-sm font-medium text-white">{n.title}</p>
                                  {n.description ? <p className="mt-1 text-xs text-white/50">{n.description}</p> : null}
                                  {n.time ? <p className="mt-2 text-[11px] text-white/35">{n.time}</p> : null}
                                </div>
                              ))
                            )}
                          </div>
                        </ScrollAreaUI.ScrollArea>
                      </PopoverUI.PopoverContent>
                    </PopoverUI.Popover>

                    <DropdownUI.DropdownMenu>
                    <DropdownUI.DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-2 py-1.5">
                      <AvatarUI.Avatar className="h-8 w-8">
                        {user.avatar ? <AvatarUI.AvatarImage src={user.avatar} alt={user.name} /> : null}
                        <AvatarUI.AvatarFallback className="bg-white/10 text-white">
                          {user.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                        </AvatarUI.AvatarFallback>
                      </AvatarUI.Avatar>
                      <span className="hidden text-sm text-white/80 sm:inline">{user.name}</span>
                    </DropdownUI.DropdownMenuTrigger>
                      <DropdownUI.DropdownMenuContent align="end" className="w-56 border-white/10 bg-[#0f0f0f] text-white">
                        <DropdownUI.DropdownMenuLabel>{user.email ?? user.meta ?? user.role}</DropdownUI.DropdownMenuLabel>
                        <DropdownUI.DropdownMenuSeparator />
                        <DropdownUI.DropdownMenuItem>Profile</DropdownUI.DropdownMenuItem>
                        <DropdownUI.DropdownMenuItem>Settings</DropdownUI.DropdownMenuItem>
                        <DropdownUI.DropdownMenuItem>Sign out</DropdownUI.DropdownMenuItem>
                      </DropdownUI.DropdownMenuContent>
                    </DropdownUI.DropdownMenu>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {breadcrumbs && breadcrumbs.length > 0 ? (
                    <BreadcrumbUI.Breadcrumb>
                      <BreadcrumbUI.BreadcrumbList>
                        {breadcrumbs.map((b, i) => (
                          <React.Fragment key={b.label}>
                            <BreadcrumbUI.BreadcrumbItem>
                              {b.href ? (
                                <BreadcrumbUI.BreadcrumbLink href={b.href}>{b.label}</BreadcrumbUI.BreadcrumbLink>
                              ) : (
                                <BreadcrumbUI.BreadcrumbPage>{b.label}</BreadcrumbUI.BreadcrumbPage>
                              )}
                            </BreadcrumbUI.BreadcrumbItem>
                            {i < breadcrumbs.length - 1 ? <BreadcrumbUI.BreadcrumbSeparator /> : null}
                          </React.Fragment>
                        ))}
                      </BreadcrumbUI.BreadcrumbList>
                    </BreadcrumbUI.Breadcrumb>
                  ) : null}
                  <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h1>
                    {subtitle ? <p className="mt-1 text-sm text-white/55">{subtitle}</p> : null}
                  </div>
                </div>
              </div>
            </header>

            <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
              <div className="space-y-6">{children}</div>
            </div>
          </div>
        </div>

        <CommandUI.CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
          <CommandUI.CommandInput placeholder="Type a command or search..." />
          <CommandUI.CommandList>
            <CommandUI.CommandEmpty>No results found.</CommandUI.CommandEmpty>
            <CommandUI.CommandGroup heading="Navigation">
              {nav.map((item) => (
                <CommandUI.CommandItem key={item.id} onSelect={() => setCommandOpen(false)}>
                  {item.label}
                </CommandUI.CommandItem>
              ))}
            </CommandUI.CommandGroup>
            <CommandUI.CommandSeparator />
            <CommandUI.CommandGroup heading="Actions">
              <CommandUI.CommandItem>Export report</CommandUI.CommandItem>
              <CommandUI.CommandItem>Create new record</CommandUI.CommandItem>
            </CommandUI.CommandGroup>
          </CommandUI.CommandList>
        </CommandUI.CommandDialog>
      </main>
    </TooltipUI.KeoltipPenyedia>
  );
}

function KbdPlaceholder() {
  return (
    <span className="ml-2 inline-flex items-center gap-1 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-white/40">
      ⌘K
    </span>
  );
}
