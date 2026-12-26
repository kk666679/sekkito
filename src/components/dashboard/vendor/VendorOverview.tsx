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

import * as BadgeUI from "@/components/ui/badge";
import * as CardUI from "@/components/ui/card";
import * as ProgressUI from "@/components/ui/progress";
import * as TabsUI from "@/components/ui/tabs";

const vendorKpis: KpiMetric[] = [
  { id: "revenue", label: "Gross sales (30d)", value: "RM 4,280", delta: "+12%", tone: "positive", icon: "credit-card", series: [20, 24, 22, 28, 30, 35, 32] },
  { id: "orders", label: "Orders to fulfill", value: "7", delta: "2 urgent", tone: "warning", icon: "package" },
  { id: "products", label: "Active products", value: "18", delta: "3 low stock", tone: "neutral", icon: "shopping-bag" },
  { id: "rating", label: "Store rating", value: "4.8", delta: "126 reviews", tone: "positive", icon: "star" },
];

const salesData = [
  { day: "Mon", sales: 120, orders: 6 },
  { day: "Tue", sales: 180, orders: 9 },
  { day: "Wed", sales: 150, orders: 7 },
  { day: "Thu", sales: 240, orders: 12 },
  { day: "Fri", sales: 300, orders: 15 },
  { day: "Sat", sales: 420, orders: 20 },
  { day: "Sun", sales: 360, orders: 18 },
];

const orderRows = [
  { id: "ORD-2401", customer: "Aina", items: "Keropok Lekor ×2", total: "RM 36.00", status: "DIBAYAR", sla: "Ship today" },
  { id: "ORD-2403", customer: "Hafiz", items: "Budu Asli ×1", total: "RM 10.00", status: "DIBUNGKUS", sla: "Ready" },
  { id: "ORD-2399", customer: "Siti", items: "Sambal Ikan Bilis ×3", total: "RM 45.00", status: "DIHANTAR", sla: "In transit" },
];

const productRows = [
  { name: "Keropok Lekor · 500g", price: "RM 18.00", stock: 42, sales: 128, status: "DITERBITKAN" },
  { name: "Keropok Keping", price: "RM 12.00", stock: 6, sales: 64, status: "DITERBITKAN" },
  { name: "Sambal Ikan Bilis", price: "RM 15.00", stock: 0, sales: 22, status: "DRAF" },
  { name: "Budu Asli Kelantan", price: "RM 10.00", stock: 30, sales: 51, status: "DITERBITKAN" },
];

const activity: ActivityItem[] = [
  { id: "v1", title: "New order received", description: "ORD-2401 · Aina · RM 36.00", time: "8m ago", tone: "positive", icon: "shopping-bag", actor: "Marketplace" },
  { id: "v2", title: "Low stock alert", description: "Keropok Keping · 6 left", time: "1h ago", tone: "warning", icon: "package", actor: "Inventory" },
  { id: "v3", title: "Review posted", description: "4.8 ★ · Keropok Lekor", time: "3h ago", tone: "positive", icon: "star", actor: "Customer" },
];

export function VendorOverview() {
  return (
    <div className="space-y-6">
      <KpiGrid metrics={vendorKpis} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <ChartPanel
          title="Sales trend"
          subtitle="Last 7 days"
          data={salesData}
          series={[
            { key: "sales", label: "Sales (RM)", color: "#B7FF3C" },
            { key: "orders", label: "Orders", color: "#A78BFA" },
          ]}
          xKey="day"
          type="bar"
        />
        <ActivityFeed title="Store activity" subtitle="Recent events" items={activity} />
      </div>

      <QuickActions
        actions={[
          { id: "add", label: "Add product", description: "Create new listing", href: "/local/", icon: "plus", tone: "primary" },
          { id: "orders", label: "Fulfill orders", description: "7 open", href: "/vendor/#orders", icon: "package" },
          { id: "earnings", label: "View earnings", description: "Payouts & reports", href: "/vendor/#earnings", icon: "wallet" },
          { id: "promos", label: "Create promotion", description: "Discounts & bundles", icon: "badge-check", tone: "secondary" },
        ]}
      />

      <TabsUI.Tabs defaultValue="orders">
        <TabsUI.TabsList>
          <TabsUI.TabsTrigger value="orders">Orders to fulfill</TabsUI.TabsTrigger>
          <TabsUI.TabsTrigger value="products">Products</TabsUI.TabsTrigger>
          <TabsUI.TabsTrigger value="performance">Performance</TabsUI.TabsTrigger>
        </TabsUI.TabsList>
        <TabsUI.TabsContent value="orders" className="mt-4">
          <SectionHeader title="Orders to fulfill" subtitle="Action items needing attention" action={<BadgeUI.Badge className="bg-amber-400/10 text-amber-300">7 open</BadgeUI.Badge>} />
          <div className="mt-4">
            <DataTable
              columns={[
                { key: "id", label: "Order" },
                { key: "customer", label: "Customer" },
                { key: "items", label: "Items" },
                { key: "total", label: "Total", align: "right" },
                { key: "status", label: "Status" },
                { key: "sla", label: "SLA" },
              ]}
              rows={orderRows}
              rowActions={(r) => [
                { label: "Mark packed", onClick: () => {} },
                { label: "Print label", onClick: () => {} },
                { label: "Contact customer", onClick: () => {} },
              ]}
            />
          </div>
        </TabsUI.TabsContent>
        <TabsUI.TabsContent value="products" className="mt-4">
          <SectionHeader title="Product catalog" subtitle="Your inventory at a glance" />
          <div className="mt-4">
            <DataTable
              columns={[
                { key: "name", label: "Product" },
                { key: "price", label: "Price", align: "right" },
                { key: "stock", label: "Stock", align: "center", render: (r) => {
                  const s = Number(r.stock);
                  return <span className={s === 0 ? "text-rose-300" : s < 10 ? "text-amber-300" : "text-white/75"}>{s === 0 ? "Out of stock" : s}</span>;
                } },
                { key: "sales", label: "Sales" },
                { key: "status", label: "Status" },
              ]}
              rows={productRows}
              selectable
              rowActions={() => [
                { label: "Edit", onClick: () => {} },
                { label: "Duplicate", onClick: () => {} },
                { label: "Archive", onClick: () => {}, destructive: true },
              ]}
            />
          </div>
        </TabsUI.TabsContent>
        <TabsUI.TabsContent value="performance" className="mt-4">
          <div className="grid gap-6 xl:grid-cols-2">
            <CardUI.Card>
              <CardUI.CardHeader>
                <CardUI.CardTitle>Performance metrics</CardUI.CardTitle>
                <CardUI.CardPenerangan>Last 30 days</CardUI.CardPenerangan>
              </CardUI.CardHeader>
              <CardUI.CardContent className="space-y-5">
                {[
                  { label: "Order completion", value: 94, color: "#16A37A" },
                  { label: "Response rate", value: 99, color: "#B7FF3C" },
                  { label: "On-time shipping", value: 88, color: "#B7FF3C" },
                ].map((m) => (
                  <div key={m.label} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/70">{m.label}</span>
                      <span className="font-medium text-white">{m.value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/8">
                      <div className="h-2 rounded-full" style={{ width: `${m.value}%`, backgroundColor: m.color }} />
                    </div>
                  </div>
                ))}
              </CardUI.CardContent>
            </CardUI.Card>
            <CardUI.Card>
              <CardUI.CardHeader>
                <CardUI.CardTitle>Earnings snapshot</CardUI.CardTitle>
              </CardUI.CardHeader>
              <CardUI.CardContent className="space-y-4">
                <div className="rounded-xl border border-white/8 bg-gradient-to-br from-[#B7FF3C]/14 to-transparent p-5">
                  <p className="text-xs uppercase tracking-[0.14em] text-white/45">Available balance</p>
                  <p className="mt-2 text-3xl font-semibold text-white">RM 1,240.00</p>
                  <p className="mt-2 text-xs text-emerald-300">Next payout: Monday</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                    <p className="text-xs text-white/45">This week</p>
                    <p className="mt-2 text-xl font-semibold text-white">RM 680</p>
                    <p className="mt-1 text-[11px] text-emerald-300">+18%</p>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                    <p className="text-xs text-white/45">Avg. per order</p>
                    <p className="mt-2 text-xl font-semibold text-white">RM 32.40</p>
                    <p className="mt-1 text-[11px] text-white/45">Last 30 days</p>
                  </div>
                </div>
              </CardUI.CardContent>
            </CardUI.Card>
          </div>
        </TabsUI.TabsContent>
      </TabsUI.Tabs>
    </div>
  );
}
