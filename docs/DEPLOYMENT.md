# Deployment

The app is a single Next.js process plus PostgreSQL.

## Suggested topology

- App: Vercel, Railway, Render, Fly.io, or any Node 20 host
- Database: Neon, Supabase, Railway PostgreSQL, or RDS
- Object storage (prescriptions later): S3, R2, or Supabase Storage

Do not hardcode a host. Set `DATABASE_URL`, `AUTH_SECRET`, and `APP_URL` on the platform.

## Production checklist

1. Generate a long `AUTH_SECRET`.
2. Set `DEV_AUTO_VERIFY_PHARMACIES=false`.
3. Run `npx prisma migrate deploy`.
4. Do **not** run the demo seed against production.
5. Put Postgres behind TLS.
6. Restrict CORS if you ever split the API host.
7. Replace Nominatim with a paid geocoder if traffic is high (Nominatim has usage policy limits).
8. Enable PostGIS when you outgrow bounding-box + haversine.

## Build

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
npm start
```

## File storage

V1 writes prescription uploads to `storage/uploads` on disk. Swap `src/lib/storage.ts` for S3/R2 before handling real prescriptions at scale. Private files must never be served from `/public`.
