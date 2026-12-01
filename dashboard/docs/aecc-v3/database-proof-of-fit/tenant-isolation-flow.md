# Tenant-Isolation Proof-of-Fit — Test Flow

**Date:** 1 December 2026  
**Result reported by live Worker:** 14 passed, 0 failed.

```mermaid
flowchart TD
    A["PowerShell invokes test Worker"] --> B["Worker validates test request"]
    B --> C["Begin database transaction"]
    C --> D["Set transaction-local app.user_id"]
    D --> E{"Which synthetic identity?"}
    E -->|"User A"| F["Attempt own workspace/record access"]
    E -->|"User B"| G["Attempt own workspace/record access"]
    F --> H["Attempt foreign workspace and record access"]
    G --> I["Attempt foreign workspace and record access"]
    H --> J["Attempt forbidden update, delete, insert"]
    I --> K["Verify isolation checks"]
    J --> L["Verify missing-identity denial"]
    K --> L
    L --> M["Rollback / isolate test effects"]
    M --> N["Return structured test results"]
```

## Observed checks

| # | Worker check | Expected outcome | Result |
|---:|---|---|---|
| 1 | User A reads own workspace | Allow | Pass |
| 2 | User A reads own record | Allow | Pass |
| 3 | User A cannot read workspace B | Deny | Pass |
| 4 | User A cannot read record B | Deny | Pass |
| 5 | User A cannot update record B | Deny | Pass |
| 6 | User A cannot delete record B | Deny | Pass |
| 7 | User A cannot insert into workspace B | Deny | Pass |
| 8 | User B reads own workspace | Allow | Pass |
| 9 | User B reads own record | Allow | Pass |
| 10 | User B cannot read workspace A | Deny | Pass |
| 11 | User B cannot read record A | Deny | Pass |
| 12 | Transaction identity does not leak | No identity in following transaction | Pass |
| 13 | Missing identity cannot read records | Deny | Pass |
| 14 | Missing identity cannot read workspaces | Deny | Pass |

## Security interpretation

The successful result demonstrates the behaviour of the specific tested operations, fixtures, Worker build, database role, and policies. It does not establish complete tenant isolation across every future AECC endpoint or data path.

The identity in this test was synthetic and fixed by the harness. The custom PostgreSQL setting `app.user_id` is not proof of caller identity. Production implementation must derive identity from a verified session and protect the propagation path.

Not tested in this run: own-tenant successful insert/update/delete; concurrent independent requests; exhaustive connection-pool reuse; search and export paths; object storage; background jobs; AI retrieval; backup/restore; deletion propagation; quota exhaustion; incident recovery.
