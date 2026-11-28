# Firestore Security Rules Emulator Test Report

- **SHA-256 (`firestore.rules`):** `9D5027DE825AC6753E1A11D28C9867E87825F546319B84009ED7C17E9AA94D57`
- **SHA-256 (`firestore.indexes.json`):** `955C87E5FB1195F568552FE7B6BFC4F4D8CEC0624897EAE5F2156113E3F2D89B`
- **Java Runtime:** `OpenJDK 21.0.13.1+2` (Eclipse Temurin)
- **Emulator:** `cloud-firestore-emulator-v1.22.0.jar` (`firebase-tools@15.37.0`)
- **Test Script:** `tests/firestore-rules-emulator.mjs` (`@firebase/rules-unit-testing`)
- **Production Rules Deployment:** **PENDING SEPARATE OWNER APPROVAL**

## Results: **10 passed, 0 failed**
1. **PASS** — Owner read and write permissions on user profile & subjects
2. **PASS** — Cross-user read and write denial (`PERMISSION_DENIED`)
3. **PASS** — Unauthenticated denial (`PERMISSION_DENIED`)
4. **PASS** — Anonymous access policy denied (`PERMISSION_DENIED`)
5. **PASS** — Invalid schema rejection (extra field / `isGuest: true`)
6. **PASS** — Unauthorized immutable field modification rejected on update (`createdAt`)
7. **PASS** — Future review timestamps allowed for `dueAt`, rejected for `reviewedAt`
8. **PASS** — Query limits enforced (`limit <= 100` allowed, unbounded or `> 100` denied)
9. **PASS** — Default-deny paths blocked (`admin/config`, `public/test`)
10. **PASS** — Account-scoped data synchronization (`syncOps`) isolated
