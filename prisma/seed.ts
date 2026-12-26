import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // clean in dependency order
  await prisma.ledgerEntry.deleteMany();
  await prisma.payout.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.checkoutSession.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.promotion.deleteMany();
  await prisma.platformPromotion.deleteMany();
  await prisma.dispatchOffer.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.rideRequest.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.blockedDate.deleteMany();
  await prisma.pricingRule.deleteMany();
  await prisma.bookingImage.deleteMany();
  await prisma.cancellationPolicy.deleteMany();
  await prisma.bookingListing.deleteMany();
  await prisma.application.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.review.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.device.deleteMany();
  await prisma.savedLocation.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.merchant.deleteMany();
  await prisma.station.deleteMany();
  await prisma.user.deleteMany();

  const now = new Date();

  const buyer = await prisma.user.create({
    data: { phone: "+60100000001", name: "Aina", roles: ["BUYER"], defaultState: "Kelantan", wallet: { create: { balance: 50000 } } },
  });
  const sellerUser = await prisma.user.create({
    data: { phone: "+60100000002", name: "Pak Awang", roles: ["SELLER"], defaultState: "Terengganu", wallet: { create: { balance: 0 } } },
  });
  const hostUser = await prisma.user.create({
    data: { phone: "+60100000003", name: "Makcik Yam", roles: ["HOST"], defaultState: "Kelantan", wallet: { create: { balance: 0 } } },
  });
  const driverUser = await prisma.user.create({
    data: { phone: "+60100000004", name: "Abu Bakar", roles: ["DRIVER"], defaultState: "Kelantan", wallet: { create: { balance: 0 } } },
  });

  const stations = await prisma.station.createManyAndReturn({
    data: [
      { code: "KOTASAS", name: "KotaSAS", state: "Pahang", isExpress: true, lat: 3.833, lng: 103.284 },
      { code: "KUANTAN", name: "Kuantan", state: "Pahang", isExpress: false, lat: 3.8077, lng: 103.326 },
      { code: "KUALA_TERENGGANU", name: "Kuala Terengganu", state: "Terengganu", isExpress: false, lat: 5.3302, lng: 103.1408 },
      { code: "DUNGUN", name: "Dungun", state: "Terengganu", isExpress: false, lat: 4.756, lng: 103.424 },
      { code: "JERTEH", name: "Jerteh", state: "Terengganu", isExpress: false, lat: 5.7426, lng: 102.4897 },
      { code: "TUNJONG", name: "Tunjong", state: "Kelantan", isExpress: false, lat: 6.1333, lng: 102.2367 },
      { code: "KOTA_BHARU", name: "Kota Bharu", state: "Kelantan", isExpress: false, lat: 6.1254, lng: 102.2381 },
    ],
  });
  const byCode = new Map(stations.map((s) => [s.code, s.id]));

  await prisma.opportunity.createMany({
    data: [
      { stationId: byCode.get("KOTASAS") ?? null, type: "KIOSK", title: "65 station kiosk & pushcart spaces", description: "F&B, groceries, travel necessities, local products. Verify terms with EOSB.", provider: "EOSB", sourceUrl: "https://www.ecrl.com.my/", contact: "EOSB / ECRL official channels", status: "OPEN", lastVerifiedAt: now, publishedAt: now },
      { stationId: byCode.get("KOTASAS") ?? null, type: "FACILITY_MANAGEMENT", title: "35 facility management packages (RM12.7m)", description: "Cleaning, landscape, pest control, building maintenance. Verify scope with EOSB.", provider: "EOSB", sourceUrl: "https://www.ecrl.com.my/", contact: "EOSB / ECRL official channels", valueMyr: 12700000, status: "OPEN", lastVerifiedAt: now, publishedAt: now },
      { stationId: byCode.get("KOTASAS") ?? null, type: "TOD_LEASING", title: "KotaSAS shopping centre & shoplot precinct", description: "Retail leasing around KotaSAS TOD; 2030 completion target. Verify with developer.", provider: "Asian Pac / KotaSAS Sdn Bhd", sourceUrl: "https://www.kotasas.com/", contact: "KotaSAS leasing", status: "OPEN", lastVerifiedAt: now, publishedAt: now },
    ],
  });

  const merchant = await prisma.merchant.create({
    data: {
      ownerUserId: sellerUser.id, name: "Pak Awang Keropok", category: "Makanan", state: "Terengganu", city: "Kuala Terengganu",
      lat: 5.329, lng: 103.141, phone: "+60912345678", verified: true, lastVerifiedAt: now,
      products: {
        create: [
          { name: "Keropok Lekor · 500g", description: "Keropok lekor segar, vacuum pack.", basePrice: 1800, stock: 40, status: "PUBLISHED", verified: true, lastVerifiedAt: now },
          { name: "Sambal Keropok", description: "Sambal pedas manis.", basePrice: 1200, stock: 60, status: "PUBLISHED", verified: true, lastVerifiedAt: now },
          { name: "Keropok Keping", description: "Rangup, sesuai goreng sendiri.", basePrice: 1500, stock: 30, status: "PUBLISHED", verified: true, lastVerifiedAt: now },
        ],
      },
      promotions: { create: [{ code: "LEKOR5", name: "RM5 off", discountType: "fixed", discountValue: 500, minSpend: 3000, startAt: now, endAt: new Date("2027-12-31"), active: true }] },
    },
    include: { products: true },
  });

  const merchant2 = await prisma.merchant.create({
    data: {
      name: "Batik Che Minah", category: "Kraftangan", state: "Kelantan", city: "Kota Bharu",
      lat: 6.1258, lng: 102.2386, phone: "+6099876543", verified: true, lastVerifiedAt: now,
      products: { create: [{ name: "Kain Batik Kelantan", description: "Batik cap, corak tradisional.", basePrice: 4500, stock: 15, status: "PUBLISHED", verified: true, lastVerifiedAt: now }] },
    },
  });

  const listing = await prisma.bookingListing.create({
    data: {
      merchantId: merchant.id,
      name: "Rumah Terapung Dungun",
      description: "Homestay tepi sungai, 10 min dari stesen Dungun. Sesuai keluarga.",
      state: "Terengganu", city: "Dungun", lat: 4.756, lng: 103.424,
      basePricePerNight: 18000, cleaningFee: 2000, maxGuests: 4, minNights: 1,
      instantBook: true, verified: true, lastVerifiedAt: now, nearStation: "DUNGUN",
      pricingRules: { create: [{ kind: "weekend", multiplier: 1.2 }] },
      cancellationPolicy: { create: { freeUntilDays: 3, partialPct: 50, partialUntilDays: 1 } },
    },
  });

  const listing2 = await prisma.bookingListing.create({
    data: {
      merchantId: merchant2.id,
      name: "Wakaf Che Yeh Homestay",
      description: "Dekat pasar malam Wakaf Che Yeh. Walking distance ke makanan.",
      state: "Kelantan", city: "Kota Bharu", lat: 6.1258, lng: 102.2386,
      basePricePerNight: 12000, cleaningFee: 1500, maxGuests: 3, minNights: 1,
      instantBook: false, verified: true, lastVerifiedAt: now, nearStation: "KOTA_BHARU",
      cancellationPolicy: { create: { freeUntilDays: 2, partialPct: 50, partialUntilDays: 1 } },
    },
  });

  await prisma.driver.create({
    data: {
      userId: driverUser.id, vehicleMake: "Perodua", vehicleModel: "Myvi", vehiclePlate: "DDV 1234", vehicleColor: "Putih",
      licenseNo: "D1234567", verified: true, status: "AVAILABLE", lat: 6.1254, lng: 102.2381, lastSeenAt: now, rating: 4.9, ratingCount: 32,
    },
  });

  await prisma.cart.create({ data: { userId: buyer.id } });

  console.log(`Seeded: ${stations.length} stations, 3 opportunities, 2 merchants, ${merchant.products.length + 1} products, 2 booking listings, 1 driver, 4 users.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
