"use client";

import * as React from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";

import { ChartPanel } from "../shared/ChartPanel";
import { DataTable } from "../shared/DataTable";
import { KpiGrid } from "../shared/KpiCard";
import { QuickActions } from "../shared/QuickActions";
import { SectionHeader } from "../shared/QuickActions";
import type { KpiMetric } from "../types";

import * as BadgeUI from "@/components/ui/badge";
import * as CardUI from "@/components/ui/card";
import * as TabsUI from "@/components/ui/tabs";

const customerKpis: KpiMetric[] = [
  { id: "active", label: "Active orders", value: "3", delta: "+1 this week", tone: "positive", icon: "shopping-bag" },
  { id: "bookings", label: "Upcoming bookings", value: "2", delta: "Next: 28 Dec", tone: "neutral", icon: "calendar-hari" },
  { id: "wallet", label: "Travel credit", value: "RM 24.00", delta: "Ready", tone: "positive", icon: "wallet" },
  { id: "saved", label: "Saved places", value: "12", delta: "3 nearby", tone: "neutral", icon: "heart" },
];

const spendData = [
  { month: "Jul", spend: 120 },
  { month: "Aug", spend: 180 },
  { month: "Sep", spend: 150 },
  { month: "Oct", spend: 240 },
  { month: "Nov", spend: 200 },
  { month: "Dec", spend: 310 },
];

const orderRows = [
  { id: "ORD-2401", item: "Keropok Lekor · 500g", merchant: "Pak Awang Keropok", total: "RM 18.00", status: "DIHANTAR", date: "2026-12-23" },
  { id: "ORD-2398", item: "Batik Kelantan", merchant: "Pasar Siti Khadijah", total: "RM 85.00", status: "DIBAYAR", date: "2026-12-22" },
  { id: "ORD-2390", item: "Kopi Pantai Timur", merchant: "Warung Kopi PT", total: "RM 24.00", status: "SELESAI", date: "2026-12-18" },
];

const bookingRows = [
  { id: "BK-1042", name: "Rumah Terapung Dungun", location: "Dungun, Terengganu", dates: "28–30 Dec 2026", total: "RM 360.00", status: "DISAHKAN" },
  { id: "BK-1035", name: "Wakaf Che Yeh Homestay", location: "Kota Bharu, Kelantan", dates: "05–06 Jan 2027", total: "RM 120.00", status: "MENUNGGU_PENGESAHAN" },
];

const rideRows = [
  { id: "TR-8821", route: "Kota Bharu → Kuala Terengganu", fare: "RM 42.50", status: "SELESAI", date: "2026-12-21" },
  { id: "TR-8840", route: "Stesen KotaSAS → Bandar Kuantan", fare: "RM 18.00", status: "PEMANDU_TIBA", date: "2026-12-24" },
];

export function CustomerOverview() {
  return (
    <div className="space-y-6">
      <KpiGrid metrics={customerKpis} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <ChartPanel
          title="Monthly spend"
          subtitle="Last 6 months"
          data={spendData}
          series={[{ key: "spend", label: "Spend (RM)", color: "#B7FF3C" }]}
          xKey="month"
          type="area"
        />
        <QuickActions
          actions={[
            { id: "shop", label: "Browse marketplace", description: "Products & local brands", href: "/local/", icon: "shopping-bag", tone: "primary" },
            { id: "ride", label: "Request a ride", description: "Station & last-mile", href: "/ride/", icon: "car" },
            { id: "stay", label: "Book a stay", description: "Homestays near ECRL", href: "/stay/", icon: "calendar-hari" },
            { id: "explore", label: "Explore map", description: "See what's nearby", href: "/explore/", icon: "map-pin" },
          ]}
        />
      </div>

      <TabsUI.Tabs defaultValue="orders">
        <TabsUI.TabsList>
          <TabsUI.TabsTrigger value="orders">Recent orders</TabsUI.TabsTrigger>
          <TabsUI.TabsTrigger value="bookings">Bookings</TabsUI.TabsTrigger>
          <TabsUI.TabsTrigger value="rides">Rides</TabsUI.TabsTrigger>
        </TabsUI.TabsList>
        <TabsUI.TabsContent value="orders" className="mt-4">
          <SectionHeader title="Recent orders" subtitle="Your latest marketplace purchases" action={<BadgeUI.Badge variant="outline">{orderRows.length}</BadgeUI.Badge>} />
          <div className="mt-4">
            <DataTable
              columns={[
                { key: "id", label: "Order" },
                { key: "item", label: "Item" },
                { key: "merchant", label: "Merchant" },
                { key: "total", label: "Total", align: "right" },
                { key: "status", label: "Status" },
                { key: "date", label: "Date" },
              ]}
              rows={orderRows}
              rowActions={() => [
                { label: "Track order", onClick: () => {} },
                { label: "Reorder", onClick: () => {} },
                { label: "Leave review", onClick: () => {} },
              ]}
            />
          </div>
        </TabsUI.TabsContent>
        <TabsUI.TabsContent value="bookings" className="mt-4">
          <SectionHeader title="Upcoming bookings" subtitle="Stays and experiences" />
          <div className="mt-4">
            <DataTable
              columns={[
                { key: "name", label: "Stay" },
                { key: "location", label: "Location" },
                { key: "dates", label: "Dates" },
                { key: "total", label: "Total", align: "right" },
                { key: "status", label: "Status" },
              ]}
              rows={bookingRows}
            />
          </div>
        </TabsUI.TabsContent>
        <TabsUI.TabsContent value="rides" className="mt-4">
          <SectionHeader title="Ride activity" subtitle="Recent and active trips" />
          <div className="mt-4">
            <DataTable
              columns={[
                { key: "id", label: "Trip" },
                { key: "route", label: "Route" },
                { key: "fare", label: "Fare", align: "right" },
                { key: "status", label: "Status" },
                { key: "date", label: "Date" },
              ]}
              rows={rideRows}
            />
          </div>
        </TabsUI.TabsContent>
      </TabsUI.Tabs>
    </div>
  );
}
