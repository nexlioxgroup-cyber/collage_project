# API design

All JSON responses:

```json
{ "success": true, "data": {}, "message": "optional" }
```

```json
{ "success": false, "error": { "code": "PHARMACY_NOT_FOUND", "message": "Pharmacy not found" } }
```

Validation: Zod on every mutating endpoint. Auth: cookie JWT, re-checked on the server.

## Auth

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | public |
| POST | `/api/auth/register/pharmacy` | public |
| POST | `/api/auth/login` | public |
| POST | `/api/auth/logout` | session |
| POST | `/api/auth/forgot-password` | public (rate limited) |
| POST | `/api/auth/reset-password` | public |
| POST | `/api/auth/verify-email` | public |
| POST | `/api/auth/resend-verification` | session |
| POST | `/api/auth/change-password` | session |

## Users

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/users/me` | session |
| PATCH | `/api/users/me` | session |
| GET/POST | `/api/users/me/addresses` | customer |
| PATCH/DELETE | `/api/users/me/addresses/:id` | owner |
| GET/POST/DELETE | `/api/users/me/favorites/pharmacies` | customer |
| GET/POST/DELETE | `/api/users/me/favorites/medicines` | customer |
| GET | `/api/users/me/notifications` | session |
| PATCH | `/api/users/me/notifications/:id/read` | owner |

## Pharmacies (public)

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/pharmacies` | public |
| GET | `/api/pharmacies/nearby?lat&lng&radius` | public |
| GET | `/api/pharmacies/:idOrSlug` | public |
| GET | `/api/pharmacies/:id/inventory` | public |
| GET | `/api/pharmacies/:id/reviews` | public |

## Pharmacy owner

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/pharmacies` | owner |
| PATCH | `/api/pharmacies/:id` | owner of pharmacy |
| PUT | `/api/pharmacies/:id/hours` | owner |
| POST | `/api/pharmacies/:id/location` | owner |
| GET/POST | `/api/pharmacies/:id/staff` | owner |
| GET | `/api/pharmacy-dashboard/overview` | staff |

## Inventory

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/inventory?pharmacyId=` | staff VIEW_INVENTORY |
| POST | `/api/inventory` | staff EDIT_INVENTORY |
| PATCH | `/api/inventory/:id` | staff EDIT_INVENTORY |
| DELETE | `/api/inventory/:id` | staff EDIT_INVENTORY |
| POST | `/api/inventory/import` | staff EDIT_INVENTORY |
| GET | `/api/inventory/template` | staff |

## Medicines (public + admin)

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/medicines` | public |
| GET | `/api/medicines/search?q=` | public |
| GET | `/api/medicines/:idOrSlug` | public |
| GET | `/api/medicines/:id/compare?lat&lng&radius` | public |
| POST/PATCH | `/api/admin/medicines` | admin |

## Requests and orders

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/medicine-requests` | customer |
| GET | `/api/medicine-requests` | customer or pharmacy |
| PATCH | `/api/medicine-requests/:id` | pharmacy staff / customer cancel |
| GET/POST | `/api/orders` | session |
| GET | `/api/orders/:id` | owner parties |

## Reviews

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/reviews` | customer |
| PATCH | `/api/admin/reviews/:id` | admin |

## Admin

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/admin/overview` | admin |
| GET | `/api/admin/pharmacies` | admin |
| PATCH | `/api/admin/pharmacies/:id/verify` | admin |
| GET | `/api/admin/users` | admin |
| GET | `/api/admin/audit` | admin |
| GET/PATCH | `/api/admin/settings` | admin |

Pharmacy verify body: `{ "action": "APPROVE" | "REJECT" | "SUSPEND" | "REACTIVATE", "reason": "..." }`
