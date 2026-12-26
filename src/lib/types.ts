export type Station = {
  id: string;
  code: string;
  name: string;
  state: string;
  isExpress: boolean;
  lat: number;
  lng: number;
  pickupZones?: unknown;
};

export type Opportunity = {
  id: string;
  stationId?: string | null;
  stationCode?: string | null;
  stationName?: string | null;
  type: "KIOSK" | "FACILITY_MANAGEMENT" | "TOD_LEASING" | "HOMESTAY" | "TENDER";
  title: string;
  description: string;
  provider: string;
  sourceUrl?: string | null;
  contact?: string | null;
  valueMyr?: number | null;
  deadline?: string | null;
  status: "OPEN" | "CLOSING_SOON" | "CLOSED";
  publishedAt?: string | null;
};

export type Peniaga = {
  id: string;
  name: string;
  category: string;
  state: string;
  stationId?: string | null;
  phone?: string | null;
  verified: boolean;
  lat?: number | null;
  lng?: number | null;
};

/** E-commerce */
export type Product = {
  id: string;
  merchantId: string;
  merchantName?: string;
  name: string;
  description?: string | null;
  priceMyr: number;
  stock: number;
  imageUrl?: string | null;
  verified?: boolean;
  state?: string;
};

export type CartItem = {
  id: string;
  productId: string;
  variantId?: string | null;
  merchantId: string;
  merchantName?: string;
  name: string;
  qty: number;
  priceMyr: number;
  imageUrl?: string | null;
};

export type Cart = {
  items: CartItem[];
  updatedAt?: string;
};

export type CheckoutPayload = {
  buyerName: string;
  buyerPhone: string;
  address: { line1: string; city: string; state: string; postcode: string };
  promotionCode?: string;
  idempotencyKey: string;
  payWithWallet: boolean;
};

export type CheckoutResult = {
  sessionId: string;
  orders: Array<{ orderId: string; merchantId: string; total: number }>;
  grandTotal: number;
  status: "PAID" | "PENDING_PAYMENT";
};

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type Order = {
  id: string;
  checkoutSessionId?: string;
  merchantId: string;
  merchantName?: string;
  status: OrderStatus;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  trackingNo?: string | null;
  createdAt: string;
  items: Array<{ productId: string; name: string; qty: number; price: number }>;
};

/** E-hailing */
export type PemanduStatus = "OFFLINE" | "AVAILABLE" | "ON_TRIP" | "BUSY";
export type RideRequestStatus = "SEARCHING" | "MATCHED" | "CANCELLED" | "EXPIRED";
export type TripStatus = "DRIVER_ARRIVING" | "IN_TRIP" | "COMPLETED" | "CANCELLED";

export type RideRequest = {
  id: string;
  riderId?: string;
  pickupLat: number;
  pickupLng: number;
  pickupAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  dropoffAddress: string;
  distanceKm: number;
  estimatedFare: number; // sen
  vehicleClass: "STANDARD" | "XL" | "PREMIUM";
  status: RideRequestStatus;
  createdAt?: string;
};

export type Trip = {
  id: string;
  requestId: string;
  driverId?: string;
  riderId?: string;
  status: TripStatus;
  actualFare?: number | null;
  actualDistanceKm?: number | null;
  startedAt?: string | null;
  completedAt?: string | null;
  request?: RideRequest;
};

/** E-booking */
export type BookingListing = {
  id: string;
  merchantId?: string;
  name: string;
  description?: string;
  state: string;
  city?: string;
  lat?: number | null;
  lng?: number | null;
  baseHargaPerNight: number; // sen
  cleaningFee?: number;
  maxTetamus: number;
  minNights: number;
  checkInTime?: string;
  checkOutTime?: string;
  instantBook: boolean;
  verified: boolean;
  lastVerifiedAt?: string | null;
  imageUrl?: string | null;
  nearStation?: string | null;
};

export type BookingStatus =
  | "PENDING_APPROVAL"
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "REJECTED";

export type Booking = {
  id: string;
  listingId: string;
  listingName?: string;
  checkIn: string;
  checkOut: string;
  malams: number;
  tetamu: number;
  subtotal: number;
  cleaningFee: number;
  serviceFee: number;
  total: number;
  status: BookingStatus;
  code?: string;
  createdAt?: string;
};

export type ListingDTO = {
  id: string;
  kind: "RIDE" | "STAY" | "PRODUCT" | "OPPORTUNITY" | "FOOD" | "TRAVEL";
  title: string;
  subtitle: string;
  priceMyr: number | null;
  unit: string | null;
  state: string;
  stationCode: string | null;
  verified: boolean;
  lastVerifiedAt: string | null;
  createdAt: string;
  href: string;
  slug?: string | null;
  imageUrl?: string | null;
  compareHargaMyr?: number | null;
  stock?: number | null;
  trackStok?: boolean;
};

export type Feed = {
  items: ListingDTO[];
  total: number;
  kind?: string;
  geojson?: import("@/lib/geo/types").PlaceCollection;
};

import type { PlaceCollection } from "@/lib/geo/types";
export type { PlaceCollection };
