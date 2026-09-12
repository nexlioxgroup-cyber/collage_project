# API documentation

Base URL: same origin as the Next.js app (`/api`).

Envelope:

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "error": { "code": "PHARMACY_NOT_FOUND", "message": "Pharmacy not found" } }
```

Auth cookie: `medifind_session` (httpOnly JWT).

See [API_DESIGN.md](./API_DESIGN.md) for the full route table.

## Public

- `GET /api/pharmacies/nearby?lat=&lng=&radius=5&sort=distance|price|rating|open&medicineId=&openNow=true`
- `GET /api/medicines/search?q=dolo`
- `GET /api/medicines/:idOrSlug`
- `GET /api/medicines/:id/compare?lat=&lng=&radius=5`
- `GET /api/pharmacies/:idOrSlug`
- `GET /api/geocode?q=nabadwip`

## Session

- `POST /api/auth/register`
- `POST /api/auth/register/pharmacy`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password` / `PUT` reset
- `GET` / `PATCH /api/users/me`

## Pharmacy staff

- `GET/POST /api/inventory`
- `PATCH/DELETE /api/inventory/:id`
- `GET/POST /api/inventory/import`
- `GET /api/pharmacy-dashboard/overview`
- `PATCH /api/pharmacies/:id/manage`
- `PUT /api/pharmacies/:id/hours`

## Customer

- `POST /api/medicine-requests`
- `GET /api/orders`
- `POST /api/reviews`
- `GET/POST/DELETE /api/favorites`

## Admin

- `GET /api/admin/overview`
- `GET` / `PATCH /api/admin/pharmacies` `{ action: "APPROVE"|"REJECT"|"SUSPEND"|"REACTIVATE" }`
- `GET/POST /api/admin/medicines`
- `GET /api/admin/users`
- `GET /api/admin/audit`
