# Disposable Database Proof-of-Fit — Architecture

**Date:** 1 December 2026  
**Scope:** Observed disposable test path; not the complete AECC production architecture.

```mermaid
flowchart TD
    A["PowerShell test request"] --> B["Cloudflare Worker<br/>aecc-pof-worker"]
    B --> C["Hyperdrive binding<br/>aecc-pof-runtime"]
    C --> D[("Neon PostgreSQL<br/>neondb")]
    D --> E["aecc_pof schema"]
    E --> F["workspaces"]
    E --> G["memberships"]
    E --> H["test_records"]
    B -. "transaction-local app.user_id" .-> D
    I["Restricted runtime role<br/>aecc_pof_runtime<br/>NOSUPERUSER · NOBYPASSRLS"] --> D
```

## Request path

1. A controlled PowerShell test request invokes the disposable Worker.
2. The Worker uses its Hyperdrive binding to connect to the Neon PostgreSQL database.
3. Database operations execute using the dedicated `aecc_pof_runtime` role.
4. The Worker sets the synthetic test identity transaction-locally using `app.user_id`.
5. PostgreSQL row-level security policies evaluate access against membership data.
6. Test operations are rolled back or otherwise isolated by the harness so the synthetic fixtures remain unchanged.

## Database controls observed

- Schema: `aecc_pof`
- Tables: `workspaces`, `memberships`, `test_records`
- RLS enabled and forced on all three tables.
- Six policies assigned to `aecc_pof_runtime`.
- Runtime role observed with `rolsuper=false`, `rolbypassrls=false`, `rolinherit=false`, `rolcreaterole=false`, and `rolcreatedb=false`.

## Boundary warning

The diagram shows the proof-of-fit harness's synthetic identity flow. It must not be mistaken for a production authentication design. The custom PostgreSQL setting `app.user_id` is not self-authenticating. A production Worker must derive the identity from a verified server-side session, then propagate that trusted identity to database operations. The database policies are defence in depth; they do not replace authentication.

No credentials, database URLs, Worker secrets, or private connection identifiers are recorded here.
