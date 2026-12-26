# Sekkito

Sekkito is a Pantai Timur marketplace and travel companion for local commerce, ECRL station discovery, rides, stays, and business opportunities. The repository contains a Next.js web client, Capacitor iOS and Android projects, and a separate Prisma-backed API.

## Current implementation

| Area | Implemented in this repository |
| --- | --- |
| Local marketplace | Product discovery, product detail, cart, checkout flow, and order views. Checkout currently uses a demo internal wallet; no real payment provider is connected. |
| ECRL | Station directory and station detail pages, with local fallback data and Capacitor Preferences caching. |
| Explore | Directory/map experience with a static GeoJSON route handler and client-side feed requests. |
| Rides | Ride request/map demonstration, location access, fare estimate, and local simulated driver/route/incident state. It is not a production dispatch or navigation service. |
| Stays | Stay discovery and detail/booking interface backed by the API contract when configured. |
| SekkitoBiz | Opportunity browsing/detail, share flow, local fallback data, and offline caching. |
| Portals | Admin verification, vendor, service-provider, and customer dashboard interfaces. Several dashboard records/actions are presentation samples. |
| Native shell | Capacitor 9 projects, app/deep-link listener, geolocation, network, preferences, push, and share plugin integration. Push delivery still needs production credentials and API configuration. |

Static/sample content and simulated workflows are labeled in the UI where applicable. Do not treat demo ride, wallet, dashboard, or directory data as live operational data.

## Repository layout

```mermaid
flowchart TB
  ROOT["Sekkito repository"]
  ROOT --> WEB["src/app<br/>Next.js routes + static GET handlers"]
  ROOT --> UI["src/components<br/>shared UI, maps, portals, native bootstrap"]
  ROOT --> CLIENT["src/lib<br/>API client, cache, queue, plugins, types"]
  ROOT --> DATA["src/data<br/>bundled directory data"]
  ROOT --> API["server/app/api<br/>separate Node API routes"]
  ROOT --> DB["prisma<br/>schema, config, seed"]
  ROOT --> ANDROID["android<br/>Capacitor Android project"]
  ROOT --> IOS["ios<br/>Capacitor Xcode project"]
  ROOT --> PUBLIC["public<br/>web assets + app-link files"]
  ROOT --> BUILD["scripts/build-mobile.mjs<br/>static export + cap sync"]
```

## Architecture and deployment boundary

The root Next.js application has two build modes:

- `npm run build` builds the web application with Next.js server support. The root app currently exposes static `GET` handlers for `/api/explore` and `/api/ride-map`.
- `npm run build:mobile` sets `CAPACITOR_BUILD=1`, exports the root app to `out/`, then runs `cap sync`. Only build-time static content and explicitly static GET handlers are included in the native web bundle.

The production API is separate under `server/`. It contains Node.js route handlers using Prisma and PostgreSQL; it is not included in the static mobile export and does not have a separate package manifest in this repository. Deploy it with a Node-compatible Next.js runtime and the root dependencies/configuration, or give it a dedicated deployment workspace before release. Set `NEXT_PUBLIC_API_URL` to the API origin expected by the client. Client API helpers use endpoint paths such as `/stations`, `/opportunities`, `/cart`, and `/orders`; the API route handlers in `server/` are mounted below `/api`. Configure a reverse proxy/base-path mapping or align these paths before production so the client and API contract match.

```mermaid
flowchart LR
  Browser["Web browser"] --> Next["Next.js web app"]
  Phone["iOS / Android WebView"] --> Static["Next.js static export: out/"]
  Static --> Capacitor["Capacitor 9 shell + native plugins"]
  Next --> API["server/ Node API<br/>mounted at /api"]
  Capacitor --> API
  API --> Prisma["Prisma 7 adapter"] --> Postgres[("PostgreSQL")]
  Next --> StaticAPI["Root static GET handlers<br/>/api/explore<br/>/api/ride-map"]
  Static --> StaticAPI
  API -. "path mapping still required" .-> ClientPaths["Client helper paths include<br/>/stations, /cart, /orders"]
```

The root `/api/explore` handler currently returns an empty route collection; `/api/ride-map` serves bundled ride-map GeoJSON. They are static export assets, not proxies to the Prisma API.

## Implemented user flows

### ECRL station directory

```mermaid
flowchart TD
  User["Open /ecrl/"] --> ReadCache["Read Capacitor Preferences cache"]
  ReadCache --> ShowCached["Show cached stations when available"]
  ReadCache --> Request["Request station data through client API helper"]
  Request -->|success| Refresh["Render remote stations and refresh cache"]
  Request -->|failure| Fallback["Keep cache or bundled fallback data"]
  User --> Detail["Open /ecrl/detail/?code=..."]
  Detail --> Lookup["Resolve station from cached, remote, or fallback list"]
```

### SekkitoBiz opportunities

```mermaid
flowchart TD
  Browse["Open /biz/"] --> Cache["Read cached opportunity list"]
  Cache --> Render["Render cache or bundled fallback"]
  Browse --> Fetch["Request opportunities from configured API"]
  Fetch -->|success| Update["Render and update Preferences cache"]
  Fetch -->|failure| Offline["Continue with cache/fallback"]
  Render --> Detail["Open /biz/detail/?id=..."]
  Detail --> Share["Share through native share plugin or platform link"]
  Detail --> Apply["Submit interest/apply request through API helper"]
  Apply --> Queue["Queue request after network failure"]
```

### Marketplace cart and checkout

```mermaid
flowchart LR
  Catalog["/local/ product catalog"] --> Add["Add product using API or queued request"]
  Add --> Cart["/local/cart/ read/update cart"]
  Cart --> Checkout["/checkout/ collect checkout details"]
  Checkout --> API["POST checkout to configured API"]
  API --> Wallet["Demo internal wallet path"]
  Wallet --> Orders["Navigate to /orders/?session=..."]
  Orders --> Detail["Open order details"]
  Note["No real card, FPX, or third-party wallet processor"] -.-> Wallet
```

### Ride screen (demonstration)

```mermaid
flowchart TD
  Ride["Open /ride/"] --> Map["Load bundled map GeoJSON and OSM tiles"]
  Ride --> Location["Optionally request device/browser location"]
  Location --> Estimate["Show local fare estimate"]
  Map --> Sim["Move simulated driver / show straight-line route"]
  Sim --> Incident["Add local road-report demo state"]
  Estimate --> Caveat["No production dispatch, live traffic, or payment"]
```

### Role portals

```mermaid
flowchart TB
  Portals["/portals/"] --> Admin["/admin/<br/>operations overview + verification queue"]
  Portals --> Vendor["/vendor/<br/>catalog, fulfillment, sales sample data"]
  Portals --> Provider["/provider/<br/>trip requests, trips, payout/document sample data"]
  Portals --> Customer["/account/<br/>orders, bookings, rides sample data"]
  Admin --> Verify["/admin/verifications/<br/>client-entered token + API requests"]
```

Portal overviews currently include static/sample dashboard values. The verification page calls the API, but the client-entered admin token approach is not production authentication.

Never put `DATABASE_URL`, `ADMIN_TOKEN`, `CRON_SECRET`, signing credentials, or other secrets in `NEXT_PUBLIC_*` variables or the mobile bundle. The current admin verification screen asks for an admin token in the client; replace this with production authentication and authorization before release.

## Requirements

- Node.js compatible with the installed Next.js 16.5.3 toolchain
- npm (commands below) or pnpm
- PostgreSQL for the separate Prisma API
- Android Studio, Android SDK, and a compatible JDK to build Android
- macOS with Xcode to build and sign iOS

The package manifest currently specifies Next.js 16.5.3, React 19.3.1, Capacitor 9.2.x, Prisma 7.10.1, and TypeScript 7.1.2. Use the lockfile as the exact dependency source of truth.

## Local development

```bash
npm install
```

Create a local `.env` from `.env.example`. Set `NEXT_PUBLIC_API_URL` to a reachable API origin for API-backed flows. The root web app can run with bundled/fallback data for some screens without it, but mutations and live data require the API.

```bash
npm run dev
```

## Build commands

```bash
npm run build          # Next.js web build
npm run build:mobile   # Next.js static export to out/, then Capacitor sync
npm run cap:sync       # Sync the current out/ web bundle and native plugins
npm run cap:android    # Open Android project in Android Studio
npm run cap:ios        # Open iOS project in Xcode (macOS only)
```

After changing web code, run `npm run build:mobile` before opening/building a native app so `android/` and `ios/` receive the current exported bundle. The native project directories are intended to remain in source control; `out/`, `.next/`, local signing files, and generated Prisma client output are ignored.

## API and database

The API handlers are under `server/app/api/`. Current groups include cart and checkout, orders, rides/trips, stays/bookings, listings/directory, wishlist, driver heartbeat, admin verification, and scheduled maintenance endpoints. The API uses PostgreSQL through Prisma 7 and `@prisma/adapter-pg`.

Example server-side setup (from the repository root):

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Set `DATABASE_URL` only in the server environment. Configure `ADMIN_TOKEN` and `CRON_SECRET` server-side if using the current protected routes. Before production, review every handler’s auth, ownership checks, validation, rate limiting, CORS, logging, and error responses; some handlers explicitly contain demo behavior or simplified matching.

## Native configuration and release readiness

Capacitor app identity is `com.sekkito.app` and the web directory is `out`. The configured plugins are App, Geolocation, Network, Preferences, Push Notifications, and Share.

Before store submission:

1. Set production API, CORS, database, authentication, and push service configuration.
2. Configure Android signing and create a signed AAB; keep keystore files and passwords out of source control.
3. Configure the Apple Developer team, signing, provisioning, and required capabilities in Xcode.
4. Replace placeholders in `public/.well-known/assetlinks.json` and `public/.well-known/apple-app-site-association` with the release certificate fingerprint and Apple team/bundle identifiers.
5. Replace generated/default launcher and splash artwork with approved brand assets; add the required web manifest icons.
6. Publish and verify a privacy policy covering location, account/order data, and push tokens; complete each store’s privacy and data-safety disclosures.
7. Test fresh install, deep links, denied permissions, offline cache, network recovery, push registration/actions, checkout/API errors, and accessibility on real devices.

The Android and iOS projects have been generated and the static mobile build/sync has passed in the current workspace. This does not establish that signed store artifacts have been built or that native release configuration is complete. iOS build/signing requires macOS/Xcode.

## Known demo and operational limits

- Ride map driver movement, direct-line routing, and road reports are local simulations. There is no live traffic, turn-by-turn routing, or production ride dispatch in that UI.
- Checkout uses a demo internal wallet. FPX and third-party e-wallet payments are not connected.
- Some portal dashboards render sample metrics and rows; connect them to authenticated user-scoped API data before relying on them operationally.
- Public OpenStreetMap tiles are used by the map demo. Choose a suitable tile provider or host tiles for production and comply with its usage policy.
- App-link association files currently contain placeholders and will not verify release installs until updated.
