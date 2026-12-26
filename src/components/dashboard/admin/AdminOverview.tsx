"use client";

import * as React from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";

import { ActivityFeed } from "../shared/ActivityFeed";
import { ChartPanel } from "../shared/ChartPanel";
import { DataTable } from "../shared/DataTable";
import { KpiGrid } from "../shared/KpiCard";
import { QuickActions } from "../shared/QuickActions";
import { SectionHeader } from "../shared/QuickActions";
import type { ActivityItem, KpiMetric } from "../types";

import * as AlertUI from "@/components/ui/alert";
import * as BadgeUI from "@/components/ui/badge";
import * as CardUI from "@/components/ui/card";
import * as TabsUI from "@/components/ui/tabs";

const adminKpis: KpiMetric[] = [
  { id: "users", label: "Active users", value: "12,480", delta: "+4.2%", tone: "positive", icon: "users", series: [10, 12, 11, 14, 13, 16, 15] },
  { id: "gmv", label: "GMV (30d)", value: "RM 86.2k", delta: "+9%", tone: "positive", icon: "credit-card", series: [30, 34, 28, 40, 38, 45, 42] },
  { id: "verif", label: "Open verifications", value: "14", delta: "5 overdue", tone: "warning", icon: "shield-check" },
  { id: "trips", label: "Live trips", value: "37", delta: "East Coast", tone: "neutral", icon: "car" },
];

const revenueData = [
  { day: "Mon", revenue: 4200, orders: 38 },
  { day: "Tue", revenue: 5100, orders: 44 },
  { day: "Wed", revenue: 4700, orders: 41 },
  { day: "Thu", revenue: 6200, orders: 52 },
  { day: "Fri", revenue: 7100, orders: 60 },
  { day: "Sat", revenue: 8400, orders: 71 },
  { day: "Sun", revenue: 6900, orders: 58 },
];

const verificationRows = [
  { id: "V-1042", type: "Vendor", name: "Warung Kopi PT", state: "Terengganu", age: "3d", status: "PENDING" },
  { id: "V-1041", type: "Driver", name: "Hafiz M.", state: "Kelantan", age: "2d", status: "PENDING" },
  { id: "V-1038", type: "Stay", name: "Rumah Terapung Dungun", state: "Terengganu", age: "12h", status: "PENDING" },
  { id: "V-1027", type: "Opportunity", name: "KotaSAS Kiosk", state: "Pahang", age: "9d", status: "STALE" },
];

const userRows = [
  { name: "Aina Rahman", role: "Customer", region: "Kota Bharu", status: "ACTIVE", joined: "2026-11-02" },
  { name: "Pak Awang", role: "Vendor", region: "Besut", status: "ACTIVE", joined: "2026-10-18" },
  { name: "Farid Ismail", role: "Provider", region: "Kuantan", status: "ACTIVE", joined: "2026-09-30" },
  { name: "Nurul Izzah", role: "Customer", region: "Dungun", status: "PENDING", joined: "2026-12-20" },
];

const activity: ActivityItem[] = [
  { id: "a1", title: "New vendor registered", description: "Warung Kopi PT · Terengganu", time: "5m ago", tone: "neutral", icon: "store", actor: "System" },
  { id: "a2", title: "Opportunity verified", description: "KotaSAS kiosk listing", time: "22m ago", tone: "positive", icon: "circle-check", actor: "Ops Admin" },
  { id: "a3", title: "Driver verification waiting", description: "3 new driver documents", time: "1h ago", tone: "warning", icon: "shield-check", actor: "Compliance" },
  { id: "a4", title: "Booking dispute opened", description: "BK-1031 · needs review", time: "2h ago", tone: "warning", icon: "message-square", actor: "Support" },
];

export function AdminOverview() {
  return (
    <div className="space-y-6">
      <AlertUI.Alert className="border-amber-400/20 bg-amber-400/5">
        <AlertUI.AlertTitle>5 verifications overdue</AlertUI.AlertTitle>
        <AlertUI.AlertPenerangan>Review the oldest items first to keep SLA healthy.</AlertUI.AlertPenerangan>
        <AlertUI.AlertAction>
          <BadgeUI.Badge variant="outline" className="text-amber-300">Action needed</BadgeUI.Badge>
        </AlertUI.AlertAction>
      </AlertUI.Alert>

      <KpiGrid metrics={adminKpis} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <ChartPanel
          title="Revenue & orders"
          subtitle="Last 7 days"
          data={revenueData}
          series={[
            { key: "revenue", label: "Revenue", color: "#B7FF3C" },
            { key: "orders", label: "Orders", color: "#A78BFA" },
          ]}
          xKey="day"
          type="area"
        />
        <ActivityFeed title="Platform activity" subtitle="Recent events" items={activity} />
      </div>

      <QuickActions
        actions={[
          { id: "verify", label: "Review verification queue", description: "14 open items", href: "/admin/verifications/", icon: "shield-check", tone: "primary" },
          { id: "users", label: "Manage users", description: "Roles & permissions", href: "/admin/#users", icon: "users" },
          { id: "listings", label: "Moderate listings", description: "Catalog & opportunities", href: "/admin/#listings", icon: "store" },
          { id: "reports", label: "Export reports", description: "CSV / PDF", icon: "download", tone: "secondary" },
        ]}
      />

      <TabsUI.Tabs defaultValue="verifications" className="w-full">
        <TabsUI.TabsList>
          <TabsUI.TabsTrigger value="verifications">Verifications</TabsUI.TabsTrigger>
          <TabsUI.TabsTrigger value="users">Users</TabsUI.TabsTrigger>
          <TabsUI.TabsTrigger value="health">System health</TabsUI.TabsTrigger>
        </TabsUI.TabsList>
        <TabsUI.TabsContent value="verifications" className="mt-4">
          <SectionHeader title="Verification queue" subtitle="Items awaiting admin review" action={<BadgeUI.Badge>{verificationRows.length} open</BadgeUI.Badge>} />
          <div className="mt-4">
            <DataTable
              columns={[
                { key: "type", label: "Type" },
                { key: "name", label: "Name" },
                { key: "state", label: "State" },
                { key: "age", label: "Age" },
                { key: "status", label: "Status", render: (r) => <span className="text-amber-300">{String(r.status)}</span> },
              ]}
              rows={verificationRows}
              rowActions={(r) => [
                { label: "Approve", onClick: () => {} },
                { label: "Reject", onClick: () => {}, destructive: true },
                { label: "View details", onClick: () => {} },
              ]}
            />
          </div>
        </TabsUI.TabsContent>
        <TabsUI.TabsContent value="users" className="mt-4">
          <SectionHeader title="User segments" subtitle="Role distribution" />
          <div className="mt-4">
            <DataTable
              columns={[
                { key: "name", label: "Name" },
                { key: "role", label: "Role" },
                { key: "region", label: "Region" },
                { key: "status", label: "Status" },
                { key: "joined", label: "Joined" },
              ]}
              rows={userRows}
              selectable
            />
          </div>
        </TabsUI.TabsContent>
        <TabsUI.TabsContent value="health" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Marketplace", status: "Operational", ok: true },
              { label: "Ride dispatch", status: "Operational", ok: true },
              { label: "Booking engine", status: "Operational", ok: true },
              { label: "ECRL sync", status: "Synced 2h ago", ok: true },
            ].map((s) => (
              <CardUI.Card key={s.label} className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/75">{s.label}</span>
                  <BadgeUI.Badge variant={s.ok ? "default" : "destructive"} className={s.ok ? "bg-emerald-400/12 text-emerald-300" : ""}>
                    {s.status}
                  </BadgeUI.Badge>
                </div>
              </CardUI.Card>
            ))}
          </div>
        </TabsUI.TabsContent>
      </TabsUI.Tabs>
    </div>
  );
}
