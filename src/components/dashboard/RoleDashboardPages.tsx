import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { DashboardShell } from "./shared/DashboardShell";
import { AdminOverview } from "./admin/AdminOverview";
import { VendorOverview } from "./vendor/VendorOverview";
import { ProviderOverview } from "./provider/ProviderOverview";
import { CustomerOverview } from "./customer/CustomerOverview";
import type { DashboardNavItem, DashboardRole, DashboardUser } from "./types";

const users = {
  admin: { id: "ops-admin", name: "Ops Admin", email: "ops@sekkito.my", role: "admin" as const, meta: "Sekkito operations" },
  vendor: { id: "vendor-demo", name: "Pak Awang", email: "vendor@sekkito.my", role: "vendor" as const, meta: "Pak Awang Keropok · Besut" },
  provider: { id: "provider-demo", name: "Farid Ismail", email: "provider@sekkito.my", role: "vendor" as const, meta: "Driver · Kuantan" },
  customer: { id: "customer-demo", name: "Aina Rahman", email: "aina@example.my", role: "customer" as const, meta: "Kota Bharu, Kelantan" },
};

function nav(items: [string, string, string, string?][], current: string): DashboardNavItem[] {
  return items.map(([id, label, href, badge]) => ({ id, label, href, badge, active: id === current }));
}

function Frame({ role, roleName, title, subtitle, accent, links, active, action, notifications, profile, children }: {
  role: DashboardRole; title: string; subtitle: string; accent: string;
  roleName?: string;
  links: [string, string, string, string?][]; active: string; action?: ReactNode;
  notifications: { id: string; title: string; description: string; time: string }[]; children: ReactNode;
  profile?: DashboardUser;
}) {
  const roleLabel = roleName ?? (role === "admin" ? "Admin" : role === "vendor" ? "Vendor" : "Customer");
  const user = profile ?? (role === "admin" ? users.admin : role === "vendor" ? users.vendor : users.customer);
  return <DashboardShell roleLabel={roleLabel} roleColor={accent} title={title} subtitle={subtitle} user={user} nav={nav(links, active)} notifications={notifications} actions={action} breadcrumbs={[{ label: "Sekkito" }, { label: roleLabel }, { label: title }]}>{children}</DashboardShell>;
}

export function AdminDashboardPage() {
  return <Frame role="admin" title="Operations overview" subtitle="A clear view of marketplace performance, people, verification, and service health across the East Coast." accent="#A78BFA" active="overview" links={[
    ["overview", "Overview", "/admin/"], ["orders", "Orders & trips", "/admin/#orders", "37"], ["catalog", "Catalog & listings", "/admin/#listings"], ["customers", "Customers", "/admin/#users"], ["vendors", "Vendors & providers", "/admin/#vendors"], ["verification", "Verification", "/admin/verifications/", "14"], ["reports", "Reports", "/admin/#reports"], ["settings", "Settings", "/admin/#settings"],
  ]} action={<Link href="/admin/verifications/" className="inline-flex items-center gap-2 rounded-xl bg-[#A78BFA] px-3.5 py-2 text-sm font-semibold text-[#100b18] transition hover:bg-[#bba4ff]"><Icon name="shield-check" size={15} aria-hidden="true" />Review queue</Link>} notifications={[
    { id: "a1", title: "Verification queue needs attention", description: "5 items are past the review target.", time: "12 min ago" }, { id: "a2", title: "Booking dispute opened", description: "A new case is waiting for triage.", time: "38 min ago" },
  ]}><AdminOverview /></Frame>;
}

export function VendorDashboardPage() {
  return <Frame role="vendor" title="Store overview" subtitle="Manage your catalog, fulfill orders, and understand what customers are buying." accent="#B7FF3C" active="overview" links={[
    ["overview", "Overview", "/vendor/"], ["orders", "Orders", "/vendor/#orders", "7"], ["catalog", "Catalog", "/vendor/#products"], ["inventory", "Inventory", "/vendor/#inventory", "3"], ["promotions", "Promotions", "/vendor/#promotions"], ["reviews", "Reviews", "/vendor/#reviews"], ["earnings", "Earnings & payouts", "/vendor/#earnings"], ["settings", "Store settings", "/vendor/#settings"],
  ]} action={<Link href="/local/" className="inline-flex items-center gap-2 rounded-xl bg-[#B7FF3C] px-3.5 py-2 text-sm font-semibold text-[#111609] transition hover:bg-[#D4FF7A]"><Icon name="plus" size={15} aria-hidden="true" />Add product</Link>} notifications={[
    { id: "v1", title: "7 orders need fulfillment", description: "Two orders are marked as urgent.", time: "8 min ago" }, { id: "v2", title: "Low stock reminder", description: "Three products are below your threshold.", time: "1 hour ago" },
  ]}><VendorOverview /></Frame>;
}

export function ProviderDashboardPage() {
  return <Frame role="vendor" roleName="Provider" title="Provider overview" subtitle="Manage trip requests, availability, service quality, and payouts from one workspace." accent="#16A37A" active="overview" links={[
    ["overview", "Overview", "/provider/"], ["requests", "Trip requests", "/provider/#requests", "6"], ["trips", "My trips", "/provider/#trips"], ["availability", "Availability", "/provider/#availability"], ["earnings", "Earnings & payouts", "/provider/#earnings"], ["documents", "Documents", "/provider/#documents", "1"], ["reviews", "Reviews", "/provider/#reviews"], ["settings", "Profile & vehicle", "/provider/#settings"],
  ]} profile={users.provider} notifications={[
    { id: "p1", title: "6 trip requests nearby", description: "Two pickup points are within 2 km.", time: "Just now" }, { id: "p2", title: "Insurance renewal due", description: "Update the certificate to keep matching active.", time: "Yesterday" },
  ]}><ProviderOverview /></Frame>;
}

export function CustomerDashboardPage() {
  return <Frame role="customer" title="Your Sekkito" subtitle="Orders, stays, rides, and saved places together in one personal dashboard." accent="#B7FF3C" active="overview" links={[
    ["overview", "Overview", "/account/"], ["orders", "My orders", "/orders/"], ["bookings", "Bookings", "/account/#bookings", "2"], ["rides", "Rides", "/account/#rides"], ["saved", "Saved places", "/account/#saved"], ["wallet", "Wallet & rewards", "/account/#wallet"], ["reviews", "My reviews", "/account/#reviews"], ["profile", "Profile & settings", "/account/#profile"],
  ]} action={<Link href="/explore/" className="inline-flex items-center gap-2 rounded-xl bg-[#B7FF3C] px-3.5 py-2 text-sm font-semibold text-[#111609] transition hover:bg-[#D4FF7A]"><Icon name="map-pin" size={15} aria-hidden="true" />Explore nearby</Link>} notifications={[
    { id: "c1", title: "Your booking is coming up", description: "Rumah Terapung Dungun · 28 Dec.", time: "Today" }, { id: "c2", title: "Order is on its way", description: "Keropok Lekor · ORD-2401.", time: "2 hours ago" },
  ]}><CustomerOverview /></Frame>;
}
