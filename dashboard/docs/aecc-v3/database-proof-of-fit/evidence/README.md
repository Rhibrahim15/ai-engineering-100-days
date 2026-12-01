# Evidence Register — 1 December 2026

This folder intentionally contains an evidence register rather than invented screenshots. No screenshots were captured during the setup session. The article uses text-based diagrams to explain the tested architecture and request flow.

## Observed evidence

### 1. Live Worker response

The user reran the deployed disposable Worker test from PowerShell on 1 December 2026. The Worker returned `success: true`, `tests_total: 14`, `tests_passed: 14`, and `tests_failed: 0`.

The 14 individual checks are transcribed in [tenant-isolation-flow.md](../tenant-isolation-flow.md). The raw JSON file was suggested for local saving as `evidence/worker-isolation-test-2026-12-01.json`, but this conversation did not confirm that the file was saved or committed. Therefore it is not represented here as an attached raw artifact.

### 2. Runtime role attributes

The database catalog query returned:

| Attribute | Value |
|---|---:|
| `rolsuper` | false |
| `rolbypassrls` | false |
| `rolinherit` | false |
| `rolcanlogin` | true |
| `rolcreaterole` | false |
| `rolcreatedb` | false |

### 3. RLS table flags

The corrected catalog query used `pg_class.relrowsecurity` and `pg_class.relforcerowsecurity`. It returned:

| Table | RLS enabled | FORCE RLS |
|---|---:|---:|
| `memberships` | true | true |
| `test_records` | true | true |
| `workspaces` | true | true |

### 4. Policies

The `pg_policies` query returned six policies, all assigned to `{aecc_pof_runtime}`:

- `membership_select_own` — memberships, SELECT
- `record_delete_member` — test_records, DELETE
- `record_insert_member` — test_records, INSERT
- `record_select_member` — test_records, SELECT
- `record_update_member` — test_records, UPDATE
- `workspace_select_member` — workspaces, SELECT

The policies used `current_setting('app.user_id', true)` and membership checks.

### 5. Synthetic fixture integrity

A post-test query returned both original synthetic records, still unchanged:

| Record ID | Workspace ID | Title |
|---|---|---|
| `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa` | `11111111-1111-4111-8111-111111111111` | Private record belonging to A |
| `bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb` | `22222222-2222-4222-8222-222222222222` | Private record belonging to B |

## Evidence limitations

- No screenshots were captured; do not imply otherwise.
- Raw Worker JSON was not confirmed saved or committed.
- SQL outputs were supplied in the conversation; no standalone SQL export or terminal transcript was confirmed.
- The article and diagrams are a curated written record of observed outputs, not a forensic evidence archive.
- Do not add database passwords, connection strings, Worker test tokens, API keys, or other secrets to Git.
- If raw outputs are later added, review them for secrets, identifiers, hostnames, and unrelated personal data first.
