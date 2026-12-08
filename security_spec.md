# FIXORA Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation (`bookings` vs `tracking_lookups`)**: Customer PII (`customerName`, `phoneNumber`, `city`, `problemDescription`, `internalNotes`) resides exclusively in `/bookings/{repairId}` and can never be read or listed by unauthenticated or non-admin clients.
2. **Verified Repair Tracking**: Public repair status lookup is strictly via single-document `get` on `/tracking_lookups/{lookupKey}` where `lookupKey` is `${repairId}__${sha256(repairId + ':' + normalizedPhone)}`. Public `list` on `/tracking_lookups` and `/bookings` is forbidden.
3. **Atomic Booking Creation**: Creating a `/bookings/{repairId}` record requires initial `status == 'Booking Received'`, no `internalNotes` injection by public users, and server timestamp equality (`createdAt == request.time`, `updatedAt == request.time`). Creating `/tracking_lookups/{lookupKey}` by a public user requires `existsAfter(/databases/$(database)/documents/bookings/$(incoming().repairId))` in the same atomic batch.
4. **Review Moderation**: Public users may submit a review only with `status == 'pending'`, `rating` between 1 and 5, and bounded text. Public `get` and `list` on `/reviews` strictly filter `resource.data.status == 'approved'`.
5. **Admin-Only Catalog & Operations**: Services, model prices, gallery items, offers, business settings, booking status/notes updates, and review approvals require `isAdmin()` (verified email in bootstrap admin list or `/admins/$(request.auth.uid)` with `email_verified == true`).

## 2. Dirty Dozen Malicious Payloads (All Must Return PERMISSION_DENIED)
1. Public `list` query on `/bookings` to scrape customer phone numbers.
2. Public `get` request on `/bookings/FXR-2026-1001` by non-admin user.
3. Public `list` query on `/tracking_lookups` to enumerate all repair IDs.
4. Public booking `create` with `status: "Repair Completed"` (state shortcutting).
5. Public booking `create` with extra ghost field `isAdminApproved: true` (shadow field).
6. Public booking `create` with `internalNotes: "Free repair"` or forged `createdAt` timestamp.
7. Public booking `create` with 5KB `repairId` or invalid path ID characters (`../admin`).
8. Public review `create` with `status: "approved"` (moderation bypass).
9. Public `list` on `/reviews` without filtering `status == 'approved'` (pending review leak).
10. Unverified email login attempting to write `/services/screen` even with matching email string.
11. Non-admin authenticated user attempting to add themselves to `/admins/{uid}` (privilege escalation).
12. Public user attempting to update `/tracking_lookups/{lookupKey}` status to `"Delivered"`.
