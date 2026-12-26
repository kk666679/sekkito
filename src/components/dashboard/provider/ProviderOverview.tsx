"use client";

import type { ReactNode } from "react";
import { ActivityFeed } from "../shared/ActivityFeed";
import { ChartPanel } from "../shared/ChartPanel";
import { DataTable } from "../shared/DataTable";
import { KpiGrid } from "../shared/KpiCard";
import { QuickActions, SectionHeader } from "../shared/QuickActions";
import type { ActivityItem, KpiMetric } from "../types";
import * as BadgeUI from "@/components/ui/badge";
import * as CardUI from "@/components/ui/card";
import * as ProgressUI from "@/components/ui/progress";
import * as TabsUI from "@/components/ui/tabs";

const metrics: KpiMetric[] = [
  { id: "requests", label: "Nearby requests", value: "6", delta: "2 within 2 km", tone: "positive", icon: "map-pin" },
  { id: "trips", label: "Trips this month", value: "84", delta: "+11%", tone: "positive", icon: "car", series: [8, 11, 10, 14, 12, 16, 18] },
  { id: "earnings", label: "Earnings (30d)", value: "RM 3,640", delta: "+8.4%", tone: "positive", icon: "wallet", series: [22, 24, 23, 27, 28, 30, 34] },
  { id: "rating", label: "Service rating", value: "4.9", delta: "128 reviews", tone: "neutral", icon: "star" },
];

const demand = [
  { day: "Mon", trips: 12, earnings: 260 }, { day: "Tue", trips: 16, earnings: 340 },
  { day: "Wed", trips: 14, earnings: 290 }, { day: "Thu", trips: 18, earnings: 390 },
  { day: "Fri", trips: 22, earnings: 470 }, { day: "Sat", trips: 28, earnings: 610 },
  { day: "Sun", trips: 20, earnings: 430 },
];

const requests = [
  { id: "RQ-8824", pickup: "KotaSAS Station", destination: "Bandar Kuantan", distance: "2.4 km", fare: "RM 18.00", status: "NEW" },
  { id: "RQ-8821", pickup: "Kuantan Sentral", destination: "Teluk Cempedak", distance: "4.1 km", fare: "RM 24.50", status: "NEW" },
  { id: "RQ-8818", pickup: "Gambang", destination: "Kuantan Airport", distance: "8.6 km", fare: "RM 42.00", status: "MATCHING" },
];

const trips = [
  { id: "TR-8821", rider: "Aina R.", route: "KotaSAS → Bandar Kuantan", fare: "RM 18.00", status: "COMPLETED", time: "Today, 9:42 AM" },
  { id: "TR-8819", rider: "Hafiz M.", route: "Kuantan Sentral → Indera Mahkota", fare: "RM 22.50", status: "COMPLETED", time: "Today, 8:16 AM" },
  { id: "TR-8814", rider: "Siti N.", route: "Beserah → Kuantan Sentral", fare: "RM 16.00", status: "COMPLETED", time: "Yesterday" },
];

const activity: ActivityItem[] = [
  { id: "p1", title: "New ride request nearby", description: "KotaSAS Station · 2.4 km away", time: "Just now", tone: "positive", icon: "map-pin" },
  { id: "p2", title: "Payout processed", description: "RM 486.50 sent to your bank", time: "2h ago", tone: "neutral", icon: "wallet" },
  { id: "p3", title: "Passenger left a review", description: "“Friendly and right on time.”", time: "Yesterday", tone: "positive", icon: "star" },
];

export function ProviderOverview() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" /></span>
          <span className="text-sm font-medium text-white">You’re online and available for trips</span>
          <BadgeUI.Badge variant="outline" className="border-emerald-400/20 text-emerald-300">Kuantan</BadgeUI.Badge>
        </div>
        <span className="text-xs text-white/45">Go offline anytime from your availability controls</span>
      </div>

      <KpiGrid metrics={metrics} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <ChartPanel title="Trips and earnings" subtitle="Your last 7 days" data={demand} series={[{ key: "trips", label: "Trips", color: "#16A37A" }, { key: "earnings", label: "Earnings (RM)", color: "#B7FF3C" }]} xKey="day" type="area" />
        <ActivityFeed title="Your activity" subtitle="Recent account updates" items={activity} />
      </div>

      <QuickActions actions={[
        { id: "online", label: "Availability", description: "Manage online hours", href: "/provider/#availability", icon: "clock-3", tone: "primary" },
        { id: "requests", label: "Find trip requests", description: "6 nearby requests", href: "/provider/#requests", icon: "map-pin" },
        { id: "earnings", label: "Payouts & earnings", description: "View balance and history", href: "/provider/#earnings", icon: "wallet" },
        { id: "verification", label: "Documents", description: "4 of 5 verified", href: "/provider/#documents", icon: "shield-check" },
      ]} />

      <TabsUI.Tabs defaultValue="requests">
        <TabsUI.TabsList>
          <TabsUI.TabsTrigger value="requests">Trip requests</TabsUI.TabsTrigger>
          <TabsUI.TabsTrigger value="trips">Recent trips</TabsUI.TabsTrigger>
          <TabsUI.TabsTrigger value="earnings">Earnings & documents</TabsUI.TabsTrigger>
        </TabsUI.TabsList>
        <TabsUI.TabsContent value="requests" className="mt-4" id="requests">
          <SectionHeader title="Requests near you" subtitle="Review pickup, destination, distance, and fare before accepting" action={<BadgeUI.Badge variant="outline">6 available</BadgeUI.Badge>} />
          <div className="mt-4"><DataTable columns={[
            { key: "pickup", label: "Pickup" }, { key: "destination", label: "Destination" },
            { key: "distance", label: "Distance" }, { key: "fare", label: "Estimated fare", align: "right" },
            { key: "status", label: "Status" },
          ]} rows={requests} rowActions={() => [{ label: "Accept request", onClick: () => {} }, { label: "View route", onClick: () => {} }]} /></div>
        </TabsUI.TabsContent>
        <TabsUI.TabsContent value="trips" className="mt-4">
          <SectionHeader title="Recent trips" subtitle="Completed and active rides" />
          <div className="mt-4"><DataTable columns={[
            { key: "id", label: "Trip" }, { key: "rider", label: "Passenger" }, { key: "route", label: "Route" },
            { key: "fare", label: "Fare", align: "right" }, { key: "status", label: "Status" }, { key: "time", label: "When" },
          ]} rows={trips} rowActions={() => [{ label: "Trip details", onClick: () => {} }, { label: "Contact support", onClick: () => {} }]} /></div>
        </TabsUI.TabsContent>
        <TabsUI.TabsContent value="earnings" className="mt-4" id="earnings">
          <div className="grid gap-4 lg:grid-cols-2">
            <CardUI.Card><CardUI.CardHeader><CardUI.CardTitle>Payout snapshot</CardUI.CardTitle><CardUI.CardPenerangan>Next scheduled payout · Monday</CardUI.CardPenerangan></CardUI.CardHeader><CardUI.CardContent>
              <p className="text-xs uppercase tracking-[0.14em] text-white/45">Available balance</p><p className="mt-2 text-3xl font-semibold">RM 486.50</p><p className="mt-2 text-xs text-emerald-300">Bank account ending in 2048</p>
            </CardUI.CardContent></CardUI.Card>
            <CardUI.Card id="documents"><CardUI.CardHeader><CardUI.CardTitle>Provider documents</CardUI.CardTitle><CardUI.CardPenerangan>Keep your profile ready for matching</CardUI.CardPenerangan></CardUI.CardHeader><CardUI.CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm"><span className="text-white/70">Verification progress</span><span className="font-medium">80%</span></div><ProgressUI.Progress value={80} />
              <div className="flex items-center justify-between border-t border-white/8 pt-3 text-sm"><span className="text-white/70">Identity, license, vehicle</span><BadgeUI.Badge variant="outline" className="text-emerald-300">Verified</BadgeUI.Badge></div>
              <div className="flex items-center justify-between text-sm"><span className="text-white/70">Insurance certificate</span><BadgeUI.Badge variant="outline" className="text-amber-300">Renewal due</BadgeUI.Badge></div>
            </CardUI.CardContent></CardUI.Card>
          </div>
        </TabsUI.TabsContent>
      </TabsUI.Tabs>
    </div>
  );
}
