export type PortalRole = "customer" | "vendor" | "provider" | "admin";

export type PortalNavItem = {
  label: string;
  href: string;
  icon: "overview" | "orders" | "bookings" | "rides" | "saved" | "products" | "earnings" | "messages" | "settings" | "verification" | "users" | "listings";
  active?: boolean;
};

export type Stat = {
  label: string;
  value: string;
  delta: string;
  tone: "positive" | "neutral" | "warning";
};

export const customerStats: Stat[] = [
  { label: "Pesanan aktif", value: "3", delta: "+1 minggu ini", tone: "positive" },
  { label: "Tempahan akan datang", value: "2", delta: "Next: 28 Dis", tone: "neutral" },
  { label: "Kredit perjalanan", value: "RM 24.00", delta: "Dompet sedia", tone: "positive" },
  { label: "Tempat disimpan", value: "12", delta: "3 berdekatan", tone: "neutral" },
];

export const customerOrders = [
  { id: "ORD-2401", item: "Keropok Lekor · 500g", merchant: "Pak Awang Keropok", total: "RM 18.00", status: "DIHANTAR", date: "2026-12-23" },
  { id: "ORD-2398", item: "Batik Kelantan", merchant: "Pasar Siti Khadijah", total: "RM 85.00", status: "DIBAYAR", date: "2026-12-22" },
  { id: "ORD-2390", item: "Kopi Pantai Timur", merchant: "Warung Kopi PT", total: "RM 24.00", status: "SELESAI", date: "2026-12-18" },
];

export const customerBookings = [
  { id: "BK-1042", name: "Rumah Terapung Dungun", location: "Dungun, Terengganu", dates: "28–30 Dis 2026", total: "RM 360.00", status: "DISAHKAN" },
  { id: "BK-1035", name: "Wakaf Che Yeh Homestay", location: "Kota Bharu, Kelantan", dates: "05–06 Jan 2027", total: "RM 120.00", status: "MENUNGGU_PENGESAHAN" },
];

export const customerRides = [
  { id: "TR-8821", route: "Kota Bharu → Kuala Terengganu", fare: "RM 42.50", status: "SELESAI", date: "2026-12-21" },
  { id: "TR-8840", route: "Stesen KotaSAS → Bandar Kuantan", fare: "RM 18.00", status: "PEMANDU_TIBA", date: "2026-12-24" },
];

export const vendorStats: Stat[] = [
  { label: "Jualan kasar (30h)", value: "RM 4,280", delta: "+12% berbanding bulan lepas", tone: "positive" },
  { label: "Pesanan perlu dipenuhi", value: "7", delta: "2 segera", tone: "warning" },
  { label: "Produk aktif", value: "18", delta: "3 stok rendah", tone: "neutral" },
  { label: "Penilaian kedai", value: "4.8", delta: "126 ulasan", tone: "positive" },
];

export const vendorProducts = [
  { name: "Keropok Lekor · 500g", price: "RM 18.00", stock: 42, status: "DITERBITKAN", sales: 128 },
  { name: "Keropok Keping", price: "RM 12.00", stock: 6, status: "DITERBITKAN", sales: 64 },
  { name: "Sambal Ikan Bilis", price: "RM 15.00", stock: 0, status: "DRAF", sales: 22 },
  { name: "Budu Asli Kelantan", price: "RM 10.00", stock: 30, status: "DITERBITKAN", sales: 51 },
];

export const vendorOrders = [
  { id: "ORD-2401", customer: "Aina", items: "Keropok Lekor ×2", total: "RM 36.00", status: "DIBAYAR", sla: "Send hari ini" },
  { id: "ORD-2403", customer: "Hafiz", items: "Budu Asli ×1", total: "RM 10.00", status: "DIBUNGKUS", sla: "Sedia" },
  { id: "ORD-2399", customer: "Siti", items: "Sambal Ikan Bilis ×3", total: "RM 45.00", status: "DIHANTAR", sla: "Dalam transit" },
];

export const providerStats: Stat[] = [
  { label: "Pendapatan hari ini", value: "RM 126.00", delta: "+RM 18 berbanding semalam", tone: "positive" },
  { label: "Perjalanan selesai", value: "9", delta: "2 dalam tempoh aktif", tone: "neutral" },
  { label: "Kadar penerimaan", value: "96%", delta: "Cemerlang", tone: "positive" },
  { label: "Penilaian", value: "4.9", delta: "312 perjalanan", tone: "positive" },
];

export const providerRequests = [
  { id: "RQ-5521", pickup: "Stesen KotaSAS", dropoff: "Kuantan City Mall", distance: "12.4 km", fare: "RM 18.00", status: "MENCARI" },
  { id: "RQ-5518", pickup: "Stesen Tunjong", dropoff: "Wakaf Che Yeh", distance: "6.1 km", fare: "RM 10.00", status: "DIPADANKAN" },
];

export const providerTrips = [
  { id: "TR-8840", rider: "Aina", route: "KotaSAS → Bandar Kuantan", fare: "RM 18.00", status: "DALAM_PERJALANAN" },
  { id: "TR-8839", rider: "Farid", route: "Kuala Terengganu → Lapangan Terbang KT", fare: "RM 32.00", status: "SELESAI" },
  { id: "TR-8832", rider: "Mira", route: "Jerteh → Jeti Besut", fare: "RM 24.00", status: "SELESAI" },
];

export const adminStats: Stat[] = [
  { label: "Pengguna aktif", value: "12,480", delta: "+4.2% bulan ini", tone: "positive" },
  { label: "Pengesahan terbuka", value: "14", delta: "5 tertangguh", tone: "warning" },
  { label: "GMV (30h)", value: "RM 86.2k", delta: "+9% berbanding bulan lepas", tone: "positive" },
  { label: "Perjalanan langsung", value: "37", delta: "Pantai Timur", tone: "neutral" },
];

export const adminActivity = [
  { event: "Vendor baharu didaftarkan", detail: "Warung Kopi PT · Terengganu", time: "5 min lalu", tone: "neutral" as const },
  { event: "Peluang disahkan", detail: "Penyenaraian kiosk KotaSAS", time: "22 min lalu", tone: "positive" as const },
  { event: "Pengesahan pemandu menunggu", detail: "3 dokumen pemandu baharu", time: "1 jam lalu", tone: "warning" as const },
  { event: "Pertikaian tempahan dibuka", detail: "BK-1031 · perlu semakan", time: "2 jam lalu", tone: "warning" as const },
];
