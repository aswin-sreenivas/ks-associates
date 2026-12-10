# Security Specification – K S Associates Admin CMS (`firestore.rules`)

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unspecified path under `/databases/{database}/documents` rejects all reads and writes.
2. **Admin Identity Verification**: Only Google-authenticated users with `request.auth.token.email_verified == true` who match a bootstrapped administrator email (`aswin.sreenivas005@gmail.com`, `sreeachoosarjoos@gmail.com`, or `ksassociatesferoke@gmail.com`) or exist in `/admins/{uid}` may create, update, or delete CMS records.
3. **PII Isolation**: Public portfolio collections (`cms_projects`, `cms_awards`, `cms_gallery`, `cms_deleted`) store zero private contact PII and are readable by website visitors (`get`, `list`). The `/admins/{adminUid}` collection stores admin email PII and is strictly locked to `isAdmin()` or self-get.
4. **Immutable Ownership & Server Timestamps**: `id`, `createdBy`, and `createdAt` cannot be modified after document creation; `createdAt` (on create) and `updatedAt` (on create and update) must equal `request.time`.
5. **Action-Based Updates & Field Allowlists**: Updates must pass `isValid[Entity](incoming())` AND restrict modified keys using `affectedKeys().hasOnly(...)` (either quick status-only update or full record update).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Create `cms_projects/test-1` without `request.auth` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Signed-in user claiming `email: "aswin.sreenivas005@gmail.com"` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Non-Admin Signed-In User**: Signed-in Google user `visitor@example.com` (`email_verified: true`) attempting to update `status` on `cms_projects/bc-road-building` -> `PERMISSION_DENIED`.
4. **Self-Privilege Escalation**: Non-admin user creating `/admins/<their_uid>` with `role: "admin"` -> `PERMISSION_DENIED`.
5. **ID Poisoning**: Admin attempting to create `/cms_projects/../../bad$id` or >128 char document ID -> `PERMISSION_DENIED` (`isValidId` fails).
6. **Shadow Field Injection**: Admin sending `isPublishedAdminOverride: true` in `cms_projects` create -> `PERMISSION_DENIED` (`keys().hasOnly` rejects).
7. **Status Enum Spoofing**: Admin setting `status: "Cancelled"` on `cms_projects` -> `PERMISSION_DENIED`.
8. **Type Poisoning**: Admin setting `title: 12345` or `verified: "yes"` -> `PERMISSION_DENIED`.
9. **Denial-of-Wallet Oversized Blob**: Admin sending `image` string > 250,000 bytes or `description` > 1,500 chars -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Admin sending `createdAt` or `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
11. **Immutable Audit Mutation**: Admin updating `createdBy` or `createdAt` on an existing `cms_projects` doc -> `PERMISSION_DENIED`.
12. **Unauthorized Admin Roster List**: Public or non-admin user listing `/admins` -> `PERMISSION_DENIED`.
13. **Deleted Marker Tampering**: Non-admin creating or deleting `/cms_deleted/projects_bc-road-building` -> `PERMISSION_DENIED`.
