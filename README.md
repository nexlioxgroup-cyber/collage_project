# MediFind

Pharmacy discovery, medicine availability, and price comparison. This is **information**, not medical advice.

## Requirements

- Node.js 20+
- Docker (recommended) **or** any PostgreSQL 14+ instance
- npm

## Installation

```bash
npm install
cp .env.example .env
npm run db:up
npm run db:migrate
npm run db:seed
npm run dev
```

If `migrate dev` already created the database, you can use:

```bash
npm run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

Password for all development users: `DevPassword123!`

| Role | Email |
| --- | --- |
| Customer | customer@example.com |
| Pharmacy owner (Nabadwip Care Pharmacy) | pharmacy@example.com |
| Admin | admin@example.com |

Never use these credentials in production.

The map defaults to Nabadwip, West Bengal so nearby search works immediately. Allow browser location or search a city/PIN.

## Environment variables

See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | JWT signing secret (32+ chars in production) |
| `APP_URL` / `NEXT_PUBLIC_APP_URL` | Canonical site URL |
| `DEV_AUTO_VERIFY_PHARMACIES` | Auto-approve new pharmacies in development |
| `GEOCODER_USER_AGENT` | Nominatim requires a contact User-Agent |

No paid map key is required. Tiles come from OpenStreetMap via Leaflet.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Next.js app + API |
| `npm test` | Unit tests (geo, hours, money, search, freshness) |
| `npm run build` | Production build |
| `npm run db:up` | Start Postgres in Docker |
| `npx prisma studio` | Inspect data |

## What works in V1

- Public browse without login
- Nearby geospatial pharmacy search (bounding box + haversine)
- Medicine search with trigram/typo help
- Price comparison, freshness labels, request/reserve
- Pharmacy owner inventory, CSV import validation, price history
- Admin verification, audit log, medicine master
- Customer dashboard, pharmacy dashboard, admin dashboard
- Interactive OSM map with markers and directions

Ordering, payments, and delivery models exist but checkout is **request / reserve** only.

## Documentation

- [RUN_PROJECT.md](./docs/RUN_PROJECT.md) — step-by-step setup and running guide
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- [DATABASE_DESIGN.md](./docs/DATABASE_DESIGN.md)
- [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md)
- [DEPLOYMENT.md](./docs/DEPLOYMENT.md)
- [API_DESIGN.md](./docs/API_DESIGN.md)
