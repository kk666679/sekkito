# Sekkito

Sekkito is an East Coast community app (Pantai Timur) with ride-hailing as the install hook and ECRL/station services plus local business opportunity discovery as the retention moat.

**Positioning:** `Gerak, ulang-alik, maju berniaga di Pantai Timur.`  
Move, commute, and grow your livelihood on the East Coast.

## Product Modules

| Module | User | Purpose |
|---|---|---|
| SekkitoRide | Riders, drivers | Station-to-destination rides where big platforms are thin |
| SekkitoECRL | Passengers | Station info, pickup zones, feeder context, arrival companion |
| SekkitoBiz | Local entrepreneurs | Curated EOSB/PMINT/TOD/facility opportunities (the moat) |
| SekkitoLocal | SMEs, passengers | Local merchant/product directory |
| SekkitoStay | Homestay operators | Stay listings near stations |
| SekkitoParcel | Drivers, SMEs | Last-mile parcel delivery (phase later) |

## Architecture (Static Mobile Shell + Separate API)

```mermaid
flowchart LR
  subgraph Mobile["Sekkito Mobile (Capacitor 9 shell)"]
    UI["Next.js 16.5 App Router\n(server web build; static mobile export)"]
    P["Capacitor Plugins\nGeolocation • Push • Preferences • Share • App"]
    C["Local cache\n(Preferences / offline-first)"]
    UI <--> C
    UI <--> P
  end

  subgraph API["Sekkito API (separate server runtime)"]
    N["Next.js Route Handlers / Node API"]
    PR["Prisma 7.10 + @prisma/adapter-pg"]
    DB[("PostgreSQL")]
    N --> PR --> DB
    CRON["Scheduler/Cron\nclosing-soon checks"]
    CRON --> N
  end

  subgraph External["External services"]
    FCM["FCM / APNs"]
    WA["WhatsApp (share deep link)"]
    SRC["Official sources\nEOSB • PMINT • Asian Pac • State agencies"]
  end

  UI -->|"HTTPS JSON (NEXT_PUBLIC_API_URL)"| N
  N -->|"push trigger"| FCM
  FCM -->|"trip/opportunity notification"| P
  UI -->|"share opportunity"| WA
  SRC -->|"curated/verified listings"| N
```

## Key Constraints

- **Web and mobile builds:** the web build uses Next.js route handlers; `pnpm build:mobile` enables static export for Capacitor. Only explicitly static `GET` route handlers are included in the mobile shell. The Prisma API in `server/` must be deployed separately.
- **Prisma runs server-side only:** Prisma 7.10 uses `prisma.config.ts` + driver adapter (`@prisma/adapter-pg`). The mobile app never imports Prisma.
- **Capacitor routing:** use `router.push()` and query-param detail routes (`/biz/detail/?id=...`, `/ecrl/detail/?code=...`). No hard internal `window.location.href` navigation.
- **TypeScript:** pinned to TS `^6` for Next.js build compatibility; TS 7 native compiler can be used separately for local checks.
- **Native value (App Store Guideline 4.2):** real push alerts, geolocation, offline cache, native share sheet.

## User Workflows

### Ride + ECRL station flow

```mermaid
flowchart TD
  A["Open Sekkito"] --> B["Pilih stesen / Pick station"]
  B --> C["View station detail\npickup zone + feeder info"]
  C --> D["Guna lokasi / Use GPS"]
  D --> E["Tempah teksi / Request ride"]
  E --> F["API creates trip"]
  F --> G["Push: driver accepted / arrival"]
  G --> H["Trip status page"]
  C --> I["Cache station data locally"]
  I --> J["Offline access on low signal"]
```

### SekkitoBiz opportunity flow (moat)

```mermaid
flowchart TD
  A["Browse Peluang / Opportunities"] --> B["Filter: Kiosk / TOD / Facility / Tender"]
  B --> C["Open opportunity detail"]
  C --> D["See source, deadline, contact, how-to-apply"]
  D --> E["Kongsi WhatsApp / Share"]
  D --> F["Save/cache for offline"]
  G["Server scheduler"] --> H{"Deadline near?"}
  H -->|Yes| I["Push: peluang hampir tamat"]
  I --> C
  J["Admin/curator verifies official source"] --> K["Publish opportunity"]
  K --> A
```

### Data sync / offline-first flow

```mermaid
sequenceDiagram
  participant U as User
  participant App as Mobile App
  participant Cache as Preferences Cache
  participant API as Sekkito API
  participant DB as PostgreSQL

  U->>App: Open Stations/Biz
  App->>Cache: Read cached data
  Cache-->>App: Cached list (if any)
  App-->>U: Render immediately (stale-while-revalidate)
  App->>API: GET /stations or /opportunities
  API->>DB: Prisma query
  DB-->>API: Rows
  API-->>App: JSON
  App->>Cache: Write fresh data + timestamp
  App-->>U: Update UI + "last updated"
```

## Project Structure

```mermaid
flowchart TB
  R["sekkito/"] --> SRC["src/"]
  R --> PRISMA["prisma/"]
  R --> SERVER["server/ (API-only Prisma helper)"]
  R --> PUBLIC["public/"]
  R --> CFG["config files"]

  SRC --> APP["app/"]
  APP --> HOME["page.tsx (home)"]
  APP --> RIDE["ride/page.tsx"]
  APP --> ECRL["ecrl/page.tsx + ecrl/detail/page.tsx"]
  APP --> BIZ["biz/page.tsx + biz/detail/page.tsx"]
  APP --> LOCAL["local/page.tsx"]
  APP --> STAY["stay/page.tsx"]
  APP --> TRIP["trip/page.tsx?id=..."]

  SRC --> COMP["components/"]
  COMP --> DL["DeepLinkListener.tsx"]
  COMP --> NB["NativeBootstrap.tsx"]
  COMP --> RF["RideRequestForm.tsx"]
  COMP --> SB["ShareButton.tsx"]

  SRC --> LIB["lib/"]
  LIB --> API["api.ts"]
  LIB --> GEO["geo.ts"]
  LIB --> PUSH["push.ts"]
  LIB --> PREF["preferences.ts"]

  PRISMA --> SCHEMA["schema.prisma"]
  PRISMA --> SEED["seed.ts"]
  CFG --> NEXT["next.config.ts"]
  CFG --> CAP["capacitor.config.ts"]
  CFG --> PCFG["prisma.config.ts"]
```

## Data Model (community modules)

```mermaid
erDiagram
  Rider ||--o{ Trip : requests
  Driver ||--o{ Trip : accepts
  Station ||--o{ Opportunity : hosts

  Rider {
    string id
    string phone
    string name
    datetime createdAt
  }
  Driver {
    string id
    string phone
    string name
    string vehiclePlate
    enum status
  }
  Trip {
    string id
    string riderId
    string driverId
    float pickupLat
    float pickupLng
    float dropoffLat
    float dropoffLng
    enum status
    int fareCents
    datetime createdAt
  }
  Station {
    string id
    string code
    string name
    string state
    boolean isExpress
    float lat
    float lng
    json pickupZones
  }
  Opportunity {
    string id
    string stationId
    enum type
    string title
    string description
    string provider
    string sourceUrl
    string contact
    int valueMyr
    datetime deadline
    enum status
    datetime publishedAt
  }
  Merchant {
    string id
    string name
    string category
    string state
    string stationId
    string phone
    boolean verified
  }
  Homestay {
    string id
    string name
    string state
    string nearStation
    int priceMyr
    string contact
    boolean verified
  }
```

## Launch Phases

```mermaid
gantt
  title Sekkito phased rollout (East Coast)
  dateFormat  YYYY-MM-DD
  axisFormat  %b %Y
  section Phase 1 Kuantan/KotaSAS
  Ride + ECRL + Biz (EOSB/FM/KotaSAS)     :a1, 2026-12-24, 30d
  section Phase 2 KT/Feeder
  Feeder info + Stay + PMINT/Cas Ligas    :a2, after a1, 30d
  section Phase 3 KB/Tunjong
  Local directory + Parcel pilot          :a3, after a2, 30d
  section Phase 4 Full network
  Jerteh/Dungun/Kemasik/Chukai            :a4, after a3, 30d
```

## Local Development

```bash
pnpm install
cp .env.example .env
pnpm dev
```

## Build

```bash
pnpm build          # web build (Next.js server runtime)
pnpm build:mobile   # static export to out/ and Capacitor sync
```

## Map demo

The Perjalanan map loads curated GeoJSON from `/api/ride-map`; Teroka also surfaces the shared
popular destinations across Kelantan, Terengganu, and Pahang. Both use OpenStreetMap tiles. The
moving driver, straight-line route, and road reports are local simulations; the app does not provide
live traffic, turn-by-turn directions, ride dispatch, or incident sharing.
The public OpenStreetMap tile service is suitable for the demo only; production deployments must
choose a tile provider or host tiles in accordance with its usage policy.

## Capacitor

Capacitor 9 is pinned in `package.json`. Keep the generated `android/` and `ios/` projects in source control so release signing, entitlements, app links, and native plugin configuration are reviewable and reproducible. Android builds require Android Studio/JDK/SDK; iOS builds and signing require macOS with Xcode.

```bash
npx cap add android   # first time
npx cap add ios       # first time; run on macOS with Xcode installed
pnpm build:mobile     # static Next.js export with CAPACITOR_BUILD=1, then cap sync
pnpm cap:android
pnpm cap:ios
```

## Prisma (API deployment only)

```bash
pnpm prisma:generate
pnpm prisma:migrate
pnpm tsx prisma/seed.ts
```

`DATABASE_URL` is server-only. Do not expose DB credentials to the mobile app.

## Native Feature Checklist (Guideline 4.2)

- Push notifications: trip status and opportunity-closing alerts (meaningful triggers).
- Geolocation: pickup near station / nearest station.
- Offline cache: stations and opportunity board stored in Capacitor Preferences.
- Native share: WhatsApp/share sheet for opportunity details.
- Deep links: `appUrlOpen` routed through Next router (no hard reload navigation).

## Store Submission Notes

- Android: configure the Play target SDK required at submission time, produce a signed AAB, and complete Data Safety disclosures for location, push tokens, and account/trip data.
- iOS: set the deployment target supported by the installed Xcode and enable only the capabilities required by implemented features. App Review notes should explain location, offline station/opportunity access, and native sharing.
- Replace the placeholder fingerprints and team ID in `public/.well-known/assetlinks.json` and `apple-app-site-association` before enabling verified app links.
- Add production launcher icons and splash assets, and publish a privacy policy URL that covers location, push tokens, and API-synced account/trip data.

## Operations Rules (SekkitoBiz)

- Curated listings only; every opportunity shows provider, source, deadline/status.
- Mark `CLOSING_SOON`/`CLOSED` by deadline; hide expired by default.
- BM-first microcopy, English secondary.
- WhatsApp share on every opportunity detail.
- Label as community listing and link official source (no implied award/eligibility).
