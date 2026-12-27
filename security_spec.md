# KAASat Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict PII Isolation**: `/users/{userId}` stores email and displayName; only `request.auth.uid == userId` (verified) or `isAdmin()` may read it. Non-owners cannot `get` or `list` `/users`.
2. **RBAC Privilege Integrity**: Admin privileges are never stored on `/users/{userId}`; they are verified strictly via `isBootstrappedAdmin()` (requiring `email_verified == true`) or `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`.
3. **Catalog Write Protection**: `/practiceTests`, `/questions`, and `/glossaryTerms` can only be created, updated, or deleted by verified admins. Public/student reads (`get` and `list`) are gated on `resource.data.published == true`.
4. **Master Gate & Ownership**: Subcollections `/users/{userId}/mockAttempts/{attemptId}` and `/users/{userId}/errorLogs/{logId}` require the parent `/users/{userId}` document to exist on create/update, and `incoming().userId == request.auth.uid`.
5. **Terminal State Locking**: `/users/{userId}/mockAttempts/{attemptId}` is created with `status == 'completed'` and cannot be mutated by students afterward.
6. **Temporal Integrity & Path Hardening**: Every single-doc operation validates `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `<= 128`), enforces `.size()` bounds on every string/list, checks `keys().hasAll` + `keys().hasOnly`, and validates `createdAt == request.time` / `updatedAt == request.time`.

## 2. The Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Admin Escalation**: Student writes `/admins/{ownUid}` -> DENIED (`!isAdmin()`).
2. **Shadow Field Injection on User**: Student creates `/users/{ownUid}` with extra key `role: "admin"` -> DENIED (`keys().hasOnly`).
3. **Email Spoofing Admin**: Unverified token (`email_verified: false`) with admin email attempts to create `/questions/q1` -> DENIED (`isVerified()`).
4. **Cross-User PII Read**: Student B reads `/users/{studentA}` -> DENIED (`request.auth.uid != userId`).
5. **Unpublished Draft Scraping**: Student queries `/questions` without `published == true` -> DENIED (`resource.data.published == true`).
6. **ID Poisoning**: Creating `/users/a;drop..table` or 500-char ID -> DENIED (`isValidId`).
7. **Timestamp Forgery**: Student creates `/users/{ownUid}/mockAttempts/m1` with backdated `createdAt` -> DENIED (`createdAt == request.time`).
8. **Score Tampering (Terminal Lock)**: Student updates `scaledScore` on completed `/users/{ownUid}/mockAttempts/m1` -> DENIED (student update forbidden).
9. **Orphaned Subcollection Write**: Student creates `/users/{ownUid}/errorLogs/e1` before `/users/{ownUid}` exists -> DENIED (`exists(parent)`).
10. **Cross-User Subcollection Ownership Spoof**: Student A creates `/users/{ownUid}/errorLogs/e1` with `userId: studentB` -> DENIED (`incoming().userId == userId`).
11. **Array Size Bomb**: Admin or attacker submits `choices` array with 50 elements or `desmosPresetLatex` with 40 elements -> DENIED (`.size() <= 6` / `<= 12`).
12. **Value Poisoning on Update**: Student updates `/users/{ownUid}/errorLogs/e1` setting `note` to a 10KB string or `mastered: "yes"` -> DENIED (`isValidErrorLog`).
