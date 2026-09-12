# Architecture

MediFind is a pharmacy discovery, medicine availability, and price comparison platform.

## Decision: single Next.js full-stack app

The repository was empty. A turborepo (`apps/web` + `apps/api`) would add operational cost without a second runtime team. V1 is therefore a **single Next.js App Router application**:

- UI: React Server Components + Client Components
- REST API: Next.js Route Handlers under `/api/*`
- Persistence: PostgreSQL via Prisma
- Auth: JWT in httpOnly cookies, verified on every protected API

This still deploys as:

- Frontend + API on Vercel / any Node host
- PostgreSQL on Neon, Supabase, Railway, or RDS

The API surface is modular (`src/modules/*`) so it can be extracted into a standalone Node service later without rewriting business logic.

## System context

```text
Browser
  → Next.js (RSC pages, dashboards, map)
  → REST /api
  → Domain modules (auth, pharmacies, medicines, inventory, requests, admin)
  → Prisma
  → PostgreSQL

Map tiles: OpenStreetMap via Leaflet (swappable provider)
Geocoding: Nominatim adapter (swappable)
Files: local disk in development, object-storage interface for prescriptions
```

## User types and access

| Role | Public browse | Own data | Platform admin |
| --- | --- | --- | --- |
| Anonymous | Search, map, prices | No | No |
| CUSTOMER | Yes | Profile, requests, favorites, reviews | No |
| PHARMACY_OWNER | Yes | Own pharmacy, inventory, staff, requests | No |
| PHARMACY_STAFF | Yes | Permissions granted by owner | No |
| ADMIN | Yes | All pharmacies, medicine master, verification, audit | Yes |

Browsing pharmacies and comparing prices **does not require login**. Login is required for request/reserve, favorites, reviews, and dashboards.

## Authentication

- Passwords hashed with bcrypt (cost 12)
- Session JWT (`jose`) in an httpOnly, Secure (prod), SameSite=Lax cookie
- Payload: `sub`, `role`, `email`
- Server-side `requireAuth(roles?)` on every protected route
- Next.js middleware (runs from `src/proxy.ts`) only gates **pages**; APIs always re-check
- Email verification + password reset tokens stored hashed, single-use
- Pharmacy owner onboarding is a dedicated flow (`/register/pharmacy`) that creates `PHARMACY_OWNER` + a `PENDING_VERIFICATION` pharmacy

In development, `DEV_AUTO_VERIFY_PHARMACIES=true` can skip admin approval. Seed data uses verified demo pharmacies.

## Map strategy

`src/lib/maps/provider.ts` is the only map coupling point.

V1 provider: **Leaflet + OpenStreetMap** (no paid key required).

Abstractions:

- `getNearbyPharmacies(lat, lng, radiusKm)`
- `calculateDistance()` (haversine)
- `geocodeAddress()` / `reverseGeocode()`
- `getDirectionsUrl()` (opens Google/Apple Maps)

Markers, clustering, radius search, and popups live in the map feature module. Google Maps or Mapbox can replace the Leaflet renderer without changing APIs.

## Geospatial search

Prisma does not model PostGIS natively. V1 uses:

1. Bounding-box filter on `latitude` / `longitude` (indexed)
2. Haversine distance in SQL for remaining rows
3. Sort/filter in SQL, never “load all pharmacies into JS”

PostGIS (`GEOGRAPHY` + GIST) is the documented scale-up path when a host enables the extension.

## Medicine and inventory

```text
Medicine (admin master)
    ↑
PharmacyMedicine (pharmacy-owned price, stock, availability)
    ↑
MedicinePriceHistory (audit of every price change)
```

Pharmacy owners **select** master medicines. They cannot create uncontrolled duplicate catalog rows. Alternatives/generics are linked via `Medicine.genericName` and optional `MedicineAlternative`.

## Requests and future orders

V1 fulfillment is **request / reserve**, not delivery checkout.

```text
MedicineRequest → (accept/reject) → optional Order (PICKUP | RESERVE)
```

`Order`, `OrderItem`, `Payment`, `Delivery` models exist so home delivery and Razorpay/Stripe can land later without a schema rewrite.

## Prescriptions

`Medicine.prescriptionRequired` blocks unrestricted purchase-style flows. Customers may attach a prescription file to a request. Files go through validate → object storage → signed URL. Private files are never public.

## Search

PostgreSQL `pg_trgm` + normalized `searchText` on medicines:

- case-insensitive
- partial match
- typo tolerance (trigram)
- name, generic, brand, manufacturer, strength, dosage form, SKU, category

OpenSearch can sit behind `src/lib/search/engine.ts` later.

## Notifications

Database notifications in V1 (`Notification`). Channel interface reserved for email / SMS / push / WhatsApp.

## Folder structure

```text
src/
  app/                    # App Router pages + route handlers
  components/             # UI primitives and layout
  features/               # customer, pharmacy, admin, map UI
  modules/                # domain services used by /api
    auth/
    users/
    pharmacies/
    medicines/
    inventory/
    requests/
    orders/
    reviews/
    admin/
  lib/                    # prisma, auth, maps, geo, search, storage
  hooks/
  stores/
  types/
prisma/
```

## Quality bar

Priority: correctness → security → data integrity → functionality → performance → UX → polish.

This is information about pharmacies and prices, **not medical advice**. The UI never diagnoses or recommends prescription drugs from symptoms.
