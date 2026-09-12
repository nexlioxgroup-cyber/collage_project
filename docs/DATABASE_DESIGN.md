# Database design

PostgreSQL + Prisma. All money is stored as integer **paise** (₹1 = 100) to avoid floating-point errors.

## ER overview

```text
User 1──* Session/Token
User 1──* CustomerAddress
User 1──* FavoritePharmacy / FavoriteMedicine
User 1──* Review / MedicineRequest / Order / Notification / SearchHistory

User (PHARMACY_OWNER) 1──* PharmacyStaff ── Pharmacy
Pharmacy 1──* PharmacyOperatingHour
Pharmacy 1──* PharmacyVerification
Pharmacy 1──* PharmacyMedicine ── Medicine
PharmacyMedicine 1──* MedicinePriceHistory

Medicine *──1 Category
Medicine *──1 Brand
Medicine *──1 Manufacturer

Order 1──* OrderItem
Order 1──* Payment
Order 1──0..1 Delivery
MedicineRequest 0..1── Prescription
```

## Enums

- `Role`: CUSTOMER, PHARMACY_OWNER, PHARMACY_STAFF, ADMIN
- `PharmacyStatus`: PENDING_VERIFICATION, VERIFIED, REJECTED, SUSPENDED
- `PharmacyType`: RETAIL, HOSPITAL, CHAIN, CLINIC, OTHER
- `AvailabilityStatus`: IN_STOCK, LIMITED, OUT_OF_STOCK
- `RequestStatus`: PENDING, ACCEPTED, REJECTED, CANCELLED, FULFILLED
- `OrderStatus`: REQUESTED, CONFIRMED, READY_FOR_PICKUP, COMPLETED, CANCELLED
- `FulfillmentType`: RESERVE, PICKUP, DELIVERY
- `StaffRole`: OWNER, MANAGER, STAFF
- `NotificationType`: REQUEST, ORDER, STOCK, VERIFICATION, PRICE, SYSTEM
- `AdminEntity`: USER, PHARMACY, MEDICINE, REVIEW, SETTING

## Core tables

### User

Identity for all roles. Unique email. Optional unique phone. `passwordHash` never stored plain.

### Pharmacy

Public listing fields + `latitude`/`longitude` + `status`. Only `VERIFIED` pharmacies appear as trusted in public search. Unverified rows are excluded from nearby search unless an admin/owner is viewing their own record.

### PharmacyStaff

Ownership and invites. Permissions JSON:

`VIEW_INVENTORY`, `EDIT_INVENTORY`, `VIEW_REQUESTS`, `MANAGE_REQUESTS`, `VIEW_ORDERS`, `MANAGE_ORDERS`

### Medicine

Admin-controlled master catalog. `searchText` is a normalized concatenation used by trigram search. `slug` unique for `/medicine/[slug]`.

### PharmacyMedicine

Unique `(pharmacyId, medicineId)`. Price + MRP in paise, stock, availability, `updatedAt` for freshness.

### MedicinePriceHistory

Every price change: old/new, actor user id, timestamp.

### SystemSetting

Key/value including stale inventory thresholds:

- `freshHours` default 24
- `warningHours` default 72

## Indexes

- User: email, phone, role
- Pharmacy: status, city, pincode, slug, (latitude, longitude)
- Medicine: name, genericName, brandName, slug, searchText (GIN trigram)
- PharmacyMedicine: pharmacyId, medicineId, availability
- MedicinePriceHistory: pharmacyMedicineId, createdAt
- MedicineRequest: customerId, pharmacyId, status
- Order: customerId, pharmacyId, status
- Notification: userId, readAt

## Geospatial

V1: btree on lat/lng + bounding box + SQL haversine.

Future: PostGIS `GEOGRAPHY(Point, 4326)` + GIST.

## Data ownership

- Pharmacy owner/staff: mutate only pharmacies they belong to
- Customer: mutate only own profile, addresses, favorites, requests, reviews
- Admin: elevated, every mutation written to `AdminAction`
