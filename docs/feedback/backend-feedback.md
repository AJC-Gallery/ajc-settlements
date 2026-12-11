# Entry B-003
Date: 2026-12-11 · Phase: 1 · Answers directive D-005 (I-1b, C-005a and the rulings of 2026-12-08) · PRs: #69 (docs), #71 (I-1b), #73 (C-005a), all merged
Status: ready to send

## 1. Done since the last entry

| Item | Report |
|---|---|
| Entry B-002 and the P-2 amendment (#69, squash ff14817) | **Done.** 75 insertions, 2 deletions. The amendment adds `EMAIL_CODE_RESEND_WAIT_SECONDS = 60` and makes every `Retry-After` at least 1 whole second. |
| I-1b, the two secrets in config (#71, squash 6d4a5bb) | **Done.** `EMAIL_CODE_SECRET` and `COUNTER_HASH_SECRET`: required, at least 32 characters after trimming, different from each other, and refused in production if they contain `local-example-only`. A `Secret` class prints as `[redacted]` in JSON, templates, `inspect` and `format`, and reads only through `reveal()`. 9 files, 292 insertions, 24 deletions: **316 counted lines**. All seven checks green. |
| Local evidence for I-1b | `pnpm verify` exit 0, 46 files, **537** tests (baseline 517 on `main`). `pnpm test:db` 7 files, 108 tests. With `NODE_ENV=production` and the example values the API refused to start with two lines naming the two secrets, and the string `local-example-only` appeared 0 times in the message. A local boot with the example values answered `{"status":"ok","commit":"unknown"}` with 200 and logged `api listening` on port 3100. |
| Dev boot proof for I-1b | **Done.** `release-dev` run 48419342840 for 6d4a5bb completed with success, and `/api/v1/health/ready` on the dev host returned 200 with commit `6d4a5bbad68e3a9fc29d3a34ba13c7280704bcee`, equal to `git rev-parse origin/main`. The dev API therefore booted with both secrets passing the checks. The owner reported the secrets set on 2026-12-08. I did not see their values. |
| Controller's conditions on I-1b | **Met.** Places that load the config or boot the API listed (only `main.ts` boots it; `package.json` `start` is what Render runs; no workflow, script or compose file boots it). The migration command does not load the config: `migrator.ts` takes only the type `EnvSource` and reads its own variable. Start-up logs only `port` and `commit`; two new tests prove that logging the whole config, or a `Secret` under an innocent key, prints no secret and no connection string. |
| C-005a, the auth contract (#73, squash 4d638ce) | **Done.** New `packages/contracts/src/locale.ts` (3 lines) and `auth.ts` (119 lines), plus the exports in `index.ts`: **157 insertions, 1 deletion** (the last line of `index.ts` gains its final newline). Types and constants only; no error codes, no tests, no change outside `packages/contracts`. Local, run by the owner with the controller's steps: both checksums matched, `pnpm verify` exit 0, 46 files, **537** tests, equal to the baseline, as predicted. CI on the pull request: the five `ci/*` checks (boundaries, db, static, unit, web) green, plus the two Vercel checks. |
| I-1g proposal | **Approved,** choices 1 to 5, with six conditions for the code (section 8). |

## 2. Not verified

- **The secret values** and that they are different on dev: the checks passed at boot, which proves they are present, long enough, different from each other and not examples.
- **C-005a:** I did not see the checksums or the staged diff myself; the owner and the controller report them. Nothing in the API imports the new types yet, so no DTO has been checked against them (each DTO will declare `implements` in I-1e). `EMAIL_CODE_PATTERN` and `RECOVERY_TOKEN_PATTERN` have no test yet (ruled: I-1e).
- **The frontend's review of C-005a** is not seen by me; the controller approved the pull request.
- **The dev host's Postgres 18** is still the owner's statement. The migrations ran there.
- **The `TRUST_PROXY_HOPS=3` measurement** is still to be recorded before I-3 ships; I have not seen it.
- **`db` as a required check on `main`:** ruled yes; I have not seen the setting.
- **What Render does when a new deploy fails to start** for this service: not seen, because the I-1b deploy succeeded.
- **Local and CI are still Postgres 17.** The change to 18 is not made.
- **The `pg` SSL warning** is still in the migrate log as far as I last saw; the explicit `verify-full` change is not made.
- **Nothing in the application uses the new tables, the two secrets, the `Secret` class or the auth contract yet.**

## 3. Blocked or decision needed

- **C-005 split: ruled.** C-005a is merged (#73). C-005b is the joint pull request: the four error codes with their statuses, the constant `IDEMPOTENT_AUTH_PATHS`, and the website's English and French mapping. `IDEMPOTENT_AUTH_PATHS` goes in C-005b, not C-005a, so the web gets the list in the pull request it builds against. The pattern test and the code-point validator go to I-1e.
- **C-005b waits for the frontend's mapping files.** I write my part when they arrive.
- **I-1e** no longer waits for C-005a. It starts when the order ruled by the controller reaches it, with its own proposal first (D-005 section 0).
- **I-1g** waits for the role in local Docker and CI (the controller drafts it when the owner says go) and for its place in the order.
- **I-1f** waits for its three conditions on `@node-rs/argon2`.

## 4. Proposed contract changes

- **C-005a: merged, additive.** `Locale` and `LOCALES`; `AUTH_PATHS`, `ME_PATH`, `NO_REFRESH_AUTH_PATHS`; the limits (name 1 to 100, email 254, password 15 to 128 in code points, a six-digit code and its pattern, the 43-character recovery token and its pattern); `EMAIL_CODE_RESEND_WAIT_SECONDS = 60`; request and response types for sign-up, verify, resend, sign-in, sign-out, `/me` and recovery.
- **C-005b, additive, to come:**
  - the codes `EMAIL_NOT_VERIFIED` (403), `CODE_INVALID` (400), `RECOVERY_LINK_INVALID` (400) and `ORIGIN_NOT_ALLOWED` (403), in `errors.ts` and `error-status.ts`;
  - `IDEMPOTENT_AUTH_PATHS`, a `const` tuple of `signUp`, `verifyEmail`, `resendCode`, `recoveryRequest` and `recoveryConfirm` (about 8 lines), so the web attaches the Idempotency-Key header from one list and the backend tests against the same list. It leaves out sign-in and refresh (the A-2 waiver request) and sign-out, which is not a create;
  - the website's English and French message for each code.

## 5. Needs from the other agent

- **Frontend:** supplies its mapping files for C-005b first; reads the code length, the password limits and the resend wait from the contract; counts password length in code points.
- **Controller:** the Postgres 18 change to local and CI (I propose the pull request); the `ajc_people_admin` role in compose and CI when the owner says go; the import-boundary table, the module allowlist and the lint rule on `Date.now()` and `Math.random()`.
- **Owner:** the `sslmode=verify-full` change after the dev boot proof; the I-1g role and its password in Neon, by the steps in the I-1g entry.

## 6. Rule conflicts and waiver requests

- None new. The F-11 waiver request for sign-in and refresh (A-2, owner: the backend agent, expiry 2027-06-30) goes into `docs/WAIVERS.md` with the pull request that adds those endpoints.

## 7. Risks noticed

- **Dev runs Postgres 18, local and CI 17** until the change is made. The Postgres 18 Docker image changed its data directory, so the compose volume line changes and the old local volume must be recreated.
- **`reveal()` returns a plain string.** The `Secret` class protects every printed form of the config, but whoever calls `reveal()` must not log the result. The logger's key-name redaction covers only the names it knows.
- **Code points against UTF-16 units.** The contract counts name and password lengths in code points; class-validator's `MaxLength` counts UTF-16 units, so a DTO built on it would reject a valid 128-code-point password that contains emoji. I-1e needs a custom validator (C-05) with a test that puts an emoji at each boundary.
- **A comment in `auth.ts` names `CODE_INVALID`,** which does not exist until C-005b. It is a comment only, so nothing breaks; it is not a missing code.
- **The two patterns repeat the length constants in string form** and can drift from them. Until the I-1e test exists, a change to a length constant must change its pattern in the same pull request.
- **Rows accumulate** in sessions, codes and reset tokens until the cleanup proposal (with I-2) and the 12-month security-log retention proposal (before the first real deployment).
- **My own mistakes this period:** none that reached the repository. One prediction was wrong on 2026-12-10: I expected the first local boot check to print the start-up line within 8 seconds, and it printed only `Terminated`. I did not call it fine; the second check, with the process in the background, showed the line and a 200. The cause was the pipe, not the code. This period I also predicted about 150 counted lines for C-005a (about 30 added in `index.ts`); the real figure is 158 (35 lines added in `index.ts`, one changed). The test count prediction (46 files, 537 tests) was right.

## 8. Owner's notes (written by you)

- I-1b is accepted. Order from here: the C-005 contract pull request first, then the Postgres 18 pull request, then the owner's SSL change, then I-1g.
- C-005 split accepted: C-005a merged as #73. `IDEMPOTENT_AUTH_PATHS` goes in C-005b. The pattern test and the code-point validator go to I-1e. The owner added D-003, D-004 and D-005 to the backend project files.
- Postgres 18 pull request: it shows the up, down, up cycle, the schema comparison and all database tests passing on 18. The steps tell the owner how to recreate the local volume for the changed data directory, and the CI service image changes too. Production must also be 18 when it is created.
- I-1g approved: role `ajc_people_admin`, column-level grants, role created outside the migration, id only first, `PEOPLE_ADMIN_DATABASE_URL`. Conditions for the code: say whether any identity table has row-level security (none does); no `RETURNING` on `security_event`, with a test; the owner's Neon steps must not leave the password in the SQL editor's history; the steps to supply the URL keep it out of files and shell history and say which Neon host the script uses; sign-in and token lookup must refuse a retired person, with the place named in I-1e or I-2; role creation in compose and CI is the controller's job.
- The `sslmode=verify-full` steps are written; the owner does them after the dev boot proof. Not urgent.
- Carried: the I-1e design notes (event detail never holds an email, code or token; `sign_out` and `session_revoked` say which kind of sign-out; the idempotent answer is inserted in the same transaction as its operation, under an advisory lock on the key); one cleanup proposal for sessions and expired codes with I-2; the 12-month security-log retention proposal before the first real deployment.

# Entry B-002
Date: 2026-12-07 · Phase: 1 · Answers directive D-005 (I-1a, I-1c, I-1d and the kinds list) · PRs: #59, #62, #66, #67 (merged); docs #55, #57, #58 (merged)
Status: ready to send

## 1. Done since the last entry

| Item | Report |
|---|---|
| Proposals P-1, P-2 and I-1 | **Approved** by the owner, with the answers recorded in the entries (docs #55, #57, #58). Additions A-1 to A-4 approved. |
| I-1a, `Clock` and `TokenSource` (#59, squash 09245b0) | **Done.** 8 new files, 242 lines. `pnpm verify` exit 0, 472 tests in 39 files, all seven checks green. Not wired into the app yet. |
| I-1c, migration A (#62, squash 71e08d5) | **Done.** `person`, `credential`, `email_verification_code`, `password_reset_token`. 384 insertions, 1 deletion. Local: `pnpm verify` exit 0 (473 tests); migrate up, down --all, up (2), down, up all as expected; `pnpm test:db` 5 files, 51 tests, audit included. CI `ci/db` green. Dev: the `release-dev` step printed `migrate up: applied 1 IdentityPersonAndCodes1796169600000`. |
| I-1d, migration B (#66, squash 90fafde) | **Done.** `session`, `security_event`, `auth_counter`, `idempotency_key`, with a shared test helper. 377 insertions, 1 deletion. Local: `pnpm verify` exit 0 (477 tests); migrate cycle as expected (up 3); `pnpm test:db` 6 files, 86 tests. CI green. Dev: `release-dev` run 47705824796 printed `migrate up: applied 1 IdentitySessionsAndLogs1796256000000`. |
| Typed kinds lists (#67, squash c3e4ce1) | **Done.** 14 security event kinds and 7 counter kinds in `common/security-kinds.ts`, the format rule written once, tests in code and against the real tables. 98 insertions. Local: `pnpm verify` exit 0 (486 tests in 41 files); `pnpm test:db` 7 files, 108 tests. CI green. |
| Owner's conditions on I-1c and I-1d | **Met.** The closed-code CHECK was added and tested; each PR stayed under 400 counted lines; local Postgres 17, CI 17 and the dev host 18 were confirmed as all at least 13 (`gen_random_uuid()`); the commands used `chmod 644`. |

## 2. Not verified

- **The two dev secrets are not set** (owner's correction). I-1b has not merged and the dev boot with them is unproven.
- **The dev host's Postgres 18** is the owner's statement; I have not seen the server's own answer. The migrations did run there.
- **The `TRUST_PROXY_HOPS=3` measurement** is still to be recorded before I-3 ships; I have not seen the numbers.
- **`db` as a required check on `main`:** ruled yes; I have not seen the setting.
- **Nothing in the application uses the new tables yet.** The evidence is schema and database tests only.
- **I did not read `scripts/db/schema-fingerprint.sql`.** CI passes the up, down, up comparison, which is the proof that matters.

## 3. Blocked or decision needed

- **I-1b** waits until the owner has set `EMAIL_CODE_SECRET` and `COUNTER_HASH_SECRET` on the dev host and says so in words. The proposal is drafted; it cannot merge before that.
- **I-1e** waits for C-005a, which waits for the frontend agent.
- **I-1f** waits for its three conditions on `@node-rs/argon2`.
- **I-1g** waits for the owner's review of the limited database role and its grants (drafted; recommendation: column-level grants, a role named `ajc_people_admin`).
- **Postgres versions:** dev is 18; local and CI are 17. Recommendation, ruled: a small PR moves local and CI to 18.

## 4. Proposed contract changes

- **Amendment to C-005, approved:** the constant `EMAIL_CODE_RESEND_WAIT_SECONDS = 60`, so the code screen need not hard-code it. Every 429 `Retry-After` is at least 1 whole second; the clamp and its test go in the PR that first adds identity 429s. No recovery-request wait constant now. Additive.

## 5. Needs from the other agent

- **Frontend:** readiness for the joint C-005 pull request; read the new constant instead of a hard-coded 60.
- **Controller:** `identity` in the import-boundary table and the allowed module folders of the guard script; a lint rule against `Date.now()` and `Math.random()` outside `config` and `platform`; the creation of the `ajc_people_admin` role in local Docker, CI and the dev database before I-1g; the move to Postgres 18; production to be created on 18.
- **Owner:** set the two secrets; the `sslmode=verify-full` change after I-1b merges (steps drafted); an answer on the I-1g role.

## 6. Rule conflicts and waiver requests

- **Kinds are format-checked only in the database,** a recorded change from I-1's "fixed list". The owner approved it on the controller's advice; the lists live in one typed place in code.
- **F-11, sign-in and refresh:** the waiver request in A-2 (replaying them would mean storing tokens, which P-02 forbids) goes into `docs/WAIVERS.md` with the pull request that adds those endpoints. Owner: the backend agent. Expiry: 2027-06-30.
- **One Postgres major version everywhere (Protocol, Environment):** dev is 18, local and CI 17. Resolution in progress, see section 3.

## 7. Risks noticed

- **Versions differ,** so a test passing on 17 may not match dev on 18. The Postgres 18 Docker image also changed its data directory (the volume is now mounted at `/var/lib/postgresql`), so the local compose file needs a change and the old local volume must be recreated.
- **Rows will accumulate:** sessions, codes and reset tokens have no DELETE for the application role. One cleanup proposal covers sessions and expired codes (due with I-2). The 12-month security-log retention proposal is due before the first real deployment.
- **The `pg` SSL warning:** the library will change the meaning of three SSL modes in its next major version. Steps for making `sslmode=verify-full` explicit are drafted for the owner.
- **My own errors this period:**
  - I wrote the dates of two migration timestamps one day off (12-01 for 12-02, and 11-10 for 11-11). The owner caught the first. No effect, the numbers sort correctly.
  - I predicted unit test counts wrongly twice (472 for 473; 474 for 477), because I forgot the registry test runs once per migration and that other merges had landed on `main`.
  - I attached the I-1d files to a message that was cut off, so they never reached the owner and cost a round.
  - I read "done" as "both secrets set" and recorded that. The owner corrected it. It is not recorded as set.

## 8. Owner's notes (written by you)

- The two dev secrets are not set yet; the owner will say so in words when they are. I-1b may be drafted but cannot merge before that.
- The stash instructions were obsolete: the frontend work merged as #68 and the kinds list as #67. Nothing is to be restored.
- P-2 amendment approved: `EMAIL_CODE_RESEND_WAIT_SECONDS = 60` in C-005; every `Retry-After` at least 1 whole second; the clamp and its test go in the PR that first adds identity 429s.
- I-1g: yes in principle to a database role of its own. The retire and reinstate script does not use the migrator role; the role has rights only on people, sessions and the security log. The exact grants go in the I-1g proposal for review.
- Postgres: a small PR moves local and CI from 17 to 18, with the up, down, up cycle, the schema comparison and all database tests shown passing on 18. Production must also be 18 when it is created.
- SSL mode: write the exact steps for `sslmode=verify-full`; the owner does them after I-1b merges. Not urgent.
- Carried: I-1e design (event detail never holds an email address, code or token, only hashes and counts; `sign_out` and `session_revoked` say in the detail which kind of sign-out; the idempotent answer is inserted in the same transaction as its operation, under an advisory lock on the key); one cleanup proposal for sessions and expired codes, with I-2; the 12-month security-log retention proposal before the first real deployment.

---

# Proposal I-1: the identity foundation
Date: 2026-11-30 · Updated: 2026-11-30 after the owner's answer · Phase: 1 · Answers directive D-005 (section 2, I-1) · No code, no pull request for the feature
Status: approved by the owner on 2026-11-30 (answer at the end of this entry, with conditions on choices 2 and 10 and on the order of the pull requests). It builds on P-1 and P-2 (both approved).

## What

The base that everything else in identity sits on. Seven small pull requests that add: a clock and a source of random values in `platform`; two new secrets with boot checks; the database tables for identity; the identity module's folder with its pure rules (email, name, password, code, token) and every approved limit as a named constant; the hashing tools (password, code, token); and the script that retires a person (A-1). No route, no email, no screen: nothing a person can see yet.

## Technical implications

### The pull requests (S-10: at most 400 changed lines each)

P-1 estimated three; counting lines against S-10 gives seven. Estimates are mine and unmeasured.

| PR | Adds | Lines | Waits for |
|---|---|---|---|
| I-1a | `Clock` and `TokenSource` in `platform` (random bytes and whole numbers), with fakes for tests | ~120 | nothing; may start, shown to the owner first |
| I-1b | `EMAIL_CODE_SECRET` and `COUNTER_HASH_SECRET` in config with boot checks, `.env.example`, README rows, test fixtures | ~200 | the owner has set both secrets on the dev host |
| I-1c | Migration A: `person`, `credential`, `email_verification_code`, `password_reset_token`, with `down()` and tests | ~300 | nothing; may start, one pull request at a time, shown to the owner first |
| I-1d | Migration B: `session`, `security_event`, `auth_counter`, `idempotency_key`, grants, `down()` and tests | ~300 | I-1c; shown to the owner first |
| I-1e | The identity module folder, the pure rules and the constants file, with unit tests | ~350 | C-005a merged (limits are read from the contract) |
| I-1f | The password, code and token hashers in `platform`, the dependency line, a timing report | ~250 | the three conditions on choice 2 |
| I-1g | The `person:retire` and `person:reinstate` script (A-1) | ~300 | I-1d and the owner's answer on the limited database role (choice 10) |

**Order, as ruled by the owner:** I-1a, I-1c and I-1d may start, one pull request at a time, each shown to the owner first. I-1b waits until the owner has set the two secrets on the dev host. I-1e waits for C-005a. I-1f and I-1g wait for their conditions.

### Tables (none has `world_id`; all ids are UUIDs and all times are `timestamptz`, S-05)

| Table | Key constraints |
|---|---|
| `person` | Unique `email_normalised`, at most 254 characters; `locale` is en or fr; `name` and `email_verified_at` may be empty, with a CHECK that a confirmed person always has a name; `retired_at` and a reason code (A-1) |
| `credential` | `person_id` is the key and a foreign key; `password_hash` must start with the argon2id marker |
| `email_verification_code` | Foreign key to `person`; purpose is sign-up or claim; `code_hmac` exactly 32 bytes; `expires_at` after `created_at`; `attempts` at least 0; the attempt's pending name and password hash; `closed_at` and a reason (used or cancelled). Several live codes per person can coexist, as choice 12 of P-1 requires |
| `password_reset_token` | `token_sha256` exactly 32 bytes and unique; `expires_at` after `created_at`; `consumed_at` |
| `session` | Foreign key to `person`; access and refresh hashes (32 bytes each); the previous refresh hash and when it was replaced; idle and absolute expiry; `revoked_at` and a reason from a fixed list; an index on `person_id` for sign-out-everywhere |
| `security_event` | Kind from a fixed list; `person_id` may be empty; request id; keyed hash of the address; small `detail` JSON. **The application role gets INSERT and SELECT only**, so history cannot be edited or deleted (F-12) |
| `auth_counter` | Key is (kind, key hash); failures at least 0; last failure time; blocked-until time |
| `idempotency_key` | Key is (endpoint, key); request hash; stored status and body; `expires_at` |

Each migration has a why-header, a working `down()`, a name that matches its timestamp, and is registered in `migrations/index.ts` (P-11; a test already fails otherwise). They only add (expand, S-11). The application role is granted exactly what each table needs and nothing else. The audit SQL must still return zero rows: no table here has `world_id` and no function is created. Policy numbers (attempt limits, lockout steps) stay constants in code, not CHECKs, so a policy change is not a migration.

### Secrets now, and later

I-1b adds `EMAIL_CODE_SECRET` and `COUNTER_HASH_SECRET`: each at least 32 characters, different from each other, and in a deployed environment different from the throwaway values in `.env.example`. `RESEND_API_KEY`, `EMAIL_FROM` and `WEB_BASE_URL` come in I-2, when sending exists, so the dev host is not forced to hold an email key before the Resend account and the `mail` subdomain are ready. Everything else (lifetimes, limits, Argon2 cost) is a constant in code (C-12).

### The pure rules in `modules/identity/domain` (C-10; no I/O, no clock)

- **Email:** trim, lower-case, domain to ASCII, reject control characters, more than 254 characters, an over-long local part, or anything that is not exactly one local part and one domain. No removal of dots or `+tags`. It agrees with the DTO's `isEmail` shape check.
- **Name:** trim, NFC, 1 to 100 characters counted in code points.
- **Password:** NFC, 15 to 128 code points, any characters, no composition rules (limits imported from the contract).
- **Code:** exactly six digits; a number from the random source becomes six digits with leading zeros.
- **Token:** the format `<session id>.<43 characters of URL-safe text>`, parsed and formed in one place.
- **Constants file:** every approved number from P-1 with its unit in the name (for example `CODE_LIFETIME_MINUTES`, `REFRESH_IDLE_DAYS`, the lockout steps of A-3).

The module has the Protocol's anatomy (domain, and later controller, service, repository) and one public door, `index.ts`. It imports only `common`, `platform` and the contract.

### Hashing, in `platform` behind small interfaces (P-02)

- **Passwords:** argon2id, 19 MiB, 2 passes, 1 lane, 16-byte salt (choice 6 of P-1), the parameters stored inside the hash string. At most 2 hashes run at once; a call that finds more than 20 waiting fails with `SERVICE_UNAVAILABLE`. A hash of a throwaway password is made at boot so a sign-in for an unknown email can spend the same time.
- **Codes and addresses:** HMAC-SHA-256 with the two secrets above, compared in constant time.
- **Tokens:** SHA-256, compared in constant time.

### The retire script (A-1, I-1g)

`pnpm --filter @ajc/api person:retire` and `person:reinstate`, run under a database role that is still to be settled (choice 10). One transaction sets or clears `retired_at` and the reason, revokes every session (retire only), and writes a security event (F-05). It prints counts and the person's id, never the email. Reasons: abuse, owner request, other.

### Dependencies (S-08)

One, for password hashing. Both candidates are MIT and typed; the facts below are from their npm pages read today, and I pin an exact version at least two weeks old in I-1f, after checking that the dev host's image and the CI runner both resolve the Linux binary.

| | `@node-rs/argon2` | `argon2` |
|---|---|---|
| Install script | None: its page says no node-gyp and no postinstall; the binary arrives as an optional package | Prebuilt binaries through an install script, which a pnpm that blocks dependency scripts would need an allowlist entry for |
| Size | About 21 kB plus the binary | About 1 MB unpacked |
| Use | About 172,000 downloads a week; the latest release I saw is 2.0.2 and the registry mirror shows it about five months old | About 359,000 a week; 0.44.0 |
| Upkeep | One main maintainer | One main maintainer |

Everything else uses Node's built-in `node:crypto` and `node:url`. The `cookie` package belongs to I-3 and is asked for there.

### Tests

Unit: one test per example for each pure rule, named "does X when Y" (S-12); the hashers (round trip, wrong password, a malformed hash returns false and does not throw, the stored parameters match the approved ones); the config checks. Database (as in `rls-helper.int.spec.ts`): the duplicate-email, CHECK and expiry constraints; the application role can INSERT but not UPDATE or DELETE `security_event`; the up, down, up job and the audit. The concept row "one identity per person" gets its row and a test named after it (S-14). The real run on dev is pasted for each pull request (P-14).

### Rules touched

F-02, F-03, F-05, F-12, F-13, C-10, C-12, P-01, P-02, P-08, P-11, S-01 to S-04, S-05, S-08, S-09 (scopes `platform`, `config`, `identity`), S-10, S-11, S-12, S-14.

## In plain words

- **What you will see:** nothing in the product. This is groundwork: the tables, the safes and the rules that sign-up and sign-in will use.
- **What could go wrong:** if the two secrets are missing on the dev host when I-1b is merged, the dev API will not start (this is deliberate) and the release will show red until you add them. Password hashing uses real memory, so on a small instance many sign-ins at once could queue; the cap of two at a time protects the instance and the cost is a short wait.
- **What it costs:** nothing in fees; seven small pull requests, each for your review.
- **What is hard to undo:** table and column names once real people exist, and the password hash settings (they can be raised later, one person at a time, at their next sign-in).

## Choices

| # | Parameter | Decided | Alternatives offered | Why |
|---|---|---|---|---|
| 1 | The split | The seven pull requests above | Fewer, larger (over 400 lines) | S-10. |
| 2 | Password library | `@node-rs/argon2`, approved on three conditions: before I-1f merges, show that the Linux binary installs on the dev host and in CI; pin an exact version at least two weeks old; `pnpm audit` must stay green | `argon2` | No install script means nothing runs on install; the other is more widely used. |
| 3 | Secrets in I-1b | Two now (`EMAIL_CODE_SECRET`, `COUNTER_HASH_SECRET`), three in I-2. You set the two on the dev host before I-1b merges | All five now | Keeps the dev host bootable without a Resend key. |
| 4 | Placeholder values | In a deployed environment, refuse the example values from `.env.example` | Check only length and distinctness | A copied example secret is public. |
| 5 | The `person` row | Allowed before confirmation: `name` and `email_verified_at` may be empty, with a CHECK that a confirmed person has a name. Several live codes per person may coexist, so no unique index limits them; I-2 proposes the cap | One live code per person (P-1's first table said so; choice 12 changed it) | Works with either way I-2 settles it, without another migration. |
| 6 | Where the limits live | Policy numbers as constants in code | CHECK constraints for them | A policy change then needs no migration. |
| 7 | `security_event` | INSERT and SELECT only for the application role; no deletion job in I-1 | A deletion job now | The 12-month retention you approved needs a job run with the migrator role; it comes with its own proposal. |
| 8 | Hash concurrency | At most 2 at once, more than 20 waiting fails with `SERVICE_UNAVAILABLE` | No cap | Memory safety on a small instance. |
| 9 | Dummy hash at boot | Yes | Compute a dummy per request | One hash at start costs little; sign-in for unknown emails then takes about the same time. |
| 10 | Retire script input | An email or a person id; reasons: abuse, owner request, other. Approved on one condition: the owner asked earlier for a database role limited to people, sessions and the security log, not the migration role. The I-1g entry proposes that role, or explains why it cannot be done, and I-1g does not start until the owner has answered it | Id only | Convenient, and the output never shows the email. |
| 11 | Timing report | Hash and verify times from your machine and from CI in I-1f; the dev host's time from a debug line during I-2's first real run | A one-off script on the dev host | No shell access to the dev host is assumed. |

## Needs from the other agent

- **Controlling agent:** C-005a merged before I-1e; `identity` added to the import-boundary table and to the allowed module folders in the guard script, and a lint rule that bans `Date.now()` and `Math.random()` outside `config` and `platform` (the Protocol asks for it; I do not edit those files). A ruling on choice 2 if you want a second opinion on the library.
- **Owner:** before I-1b merges, generate two random strings of at least 32 characters and set them on the dev host (never paste them in chat).

## Not verified

- I read `apps/api` at 48b62d0. I have not read the CI changes of #44 (including `scripts/db/schema-fingerprint.sql`); the up, down, up job will show whether my `down()` restores the schema exactly.
- The npm figures above come from pages read today, not from the lockfile. I do not know the dev host's Linux image, or whether the repository's pnpm blocks dependency install scripts.
- My line estimates are guesses until the code exists.
- That the `@node-rs/argon2` Linux binary installs on the dev host and in CI is not yet shown; it is a condition for I-1f.
- Whether a database role limited to people, sessions and the security log is possible is not yet worked out; the I-1g entry settles it.

## Owner's answer (written by you)

Answer recorded 2026-11-30, copied from the owner's message.

Approved as written: 1, 3, 4, 5, 6, 7, 8, 9, 11.
2: approved, @node-rs/argon2, on three conditions. Before I-1f merges, show
that the Linux binary installs on the dev host and in CI. Pin an exact version
at least two weeks old. pnpm audit must stay green.
10: approved for the input and the reasons, with one condition. Earlier the
owner asked for a database role limited to people, sessions and the security
log, not the migration role. Propose that role in your I-1g entry, or explain
why it cannot be done. I-1g does not start until the owner has answered that.
Order: I-1a, I-1c and I-1d may start, one pull request at a time, each shown
to the owner first. I-1b waits until the owner has set the two secrets on the
dev host. I-1e waits for C-005a. I-1f and I-1g wait for their conditions.

---

# Proposal P-2: the auth contract (C-005)
Date: 2026-11-30 · Updated: 2026-11-30 after the owner's answer · Phase: 1 · Answers directive D-005 (section 3, the contract sequence) · No code, no pull request for the contract yet
Status: approved by the owner on 2026-11-30 (answer at the end of this entry; choice 12 as ruled there). It builds on P-1 (approved, with A-1 to A-4). The contract pull request waits until the frontend agent is ready.

## What

One pull request, C-005, in `packages/contracts`, before any identity code, so the frontend can build against types. It adds the paths, limits, request and response types and the new error codes for: sign-up, email verify, email resend, sign-in, sign-out, refresh, `GET /me`, recovery request and recovery confirm. It is additive: nothing existing changes. Not in C-005: the claim step (the I-2 proposal settles its detail, then a later contract change C-006 adds its types), `GET /worlds`, changing the language preference, and the `Permission` list.

## Technical implications

### Files in `packages/contracts/src`

- `locale.ts` (new): `LOCALES` (en, fr) and the `Locale` type. The web later reads them from here instead of its own copy.
- `auth.ts` (new): `AUTH_PATHS` (relative to `API_PREFIX`), `NO_REFRESH_AUTH_PATHS` (sign-in and refresh, the two paths whose 401 the client never answers with a refresh), the limits below, `SignOutScope`, and the request and response types.
- `errors.ts` and `error-status.ts`: four new codes and their statuses. The status map is written once, and a code without a status fails to compile.
- `index.ts`: the exports. Estimated 200 to 250 changed lines, under the 400 of S-10.

### The endpoints (paths follow the Backend Document's route map; verify and resend are new)

| Endpoint | Request | Success | Errors | Idempotency-Key |
|---|---|---|---|---|
| `POST /auth/sign-up` | name, email, password, locale | 202 `{status: "check_email"}`, the same for every email | 400 `VALIDATION_FAILED`, 409 `IDEMPOTENCY_KEY_REUSED`, 429 | required |
| `POST /auth/email/verify` | email, code | 200 `{status: "verified"}`; does not sign the person in | 400 `CODE_INVALID`, 400 `VALIDATION_FAILED`, 409, 429 | required |
| `POST /auth/email/resend` | email | 202 `{status: "check_email"}` | 400 `VALIDATION_FAILED`, 409, 429 | required |
| `POST /auth/sign-in` | email, password | 200 `{person}` and two cookies | 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 400 `VALIDATION_FAILED`, 429 | not used (waiver in A-2) |
| `POST /auth/sign-out` | optional scope: device or all | 204, cookies cleared | 401 `UNAUTHENTICATED` | not used |
| `POST /auth/refresh` | none (the refresh cookie) | 204 and two new cookies | 401 `UNAUTHENTICATED` (cookies cleared) | not used (waiver in A-2) |
| `GET /me` | none | 200 `{person}` | 401 `UNAUTHENTICATED` | not applicable |
| `POST /auth/recovery/request` | email | 202 `{status: "check_email"}` | 400, 409, 429 | required |
| `POST /auth/recovery/confirm` | token, password | 200 `{status: "password_changed"}`; revokes every session, does not sign in | 400 `RECOVERY_LINK_INVALID`, 400 `VALIDATION_FAILED`, 409, 429 | required |

- **`person` in responses:** id, name, email, locale. Nothing else (C-13). A person who can sign in is always confirmed, so there is no "confirmed" field.
- **Limits shared as constants (C-03):** name 1 to 100 characters after trimming; email at most 254; password 15 to 128 characters counted as Unicode code points; code exactly six digits; recovery token a fixed 43 characters of URL-safe text; the resend wait of 60 seconds (`EMAIL_CODE_RESEND_WAIT_SECONDS`).
- **New error codes**, each `details: null`:

| Code | Status | Meaning |
|---|---|---|
| `EMAIL_NOT_VERIFIED` | 403 | The password was right, the email is not confirmed yet. |
| `CODE_INVALID` | 400 | The code is wrong, expired, used or unknown (one answer, as approved in P-1 choice 14). |
| `RECOVERY_LINK_INVALID` | 400 | The recovery token is wrong, expired, used or unknown. |
| `ORIGIN_NOT_ALLOWED` | 403 | A state-changing request came without an allowed `Origin` (P-1 choice 9). |

- **Rate limits:** every 429 carries `Retry-After` in whole seconds, and no other status does. Existing codes reused: `UNAUTHENTICATED`, `VALIDATION_FAILED`, `RATE_LIMITED`, `IDEMPOTENCY_KEY_REUSED`. No new constraint names are needed (`required`, `isString`, `isEmail`, `isOneOf`, `minLength`, `maxLength`, `pattern` cover every field).
- **Cookies** are not types. The contract file documents them in comments: the tokens live only in `HttpOnly` cookies and never in a body; the web sends credentials with every call; every state-changing call must come from the browser, so server code in the web app must not issue POSTs on a person's behalf.

### Rules touched

S-05 and S-06 (stable codes, one envelope, `/api/v1`), S-08 (no new dependency), S-09 (commit scope `contracts`), S-10 (size), C-03 (bounds as shared constants), C-06 (a status defined once), C-13 (shaped responses), F-11 (the header constants already exist; A-2 sets which endpoints use them), P-05 (sign-in answers one 401 for wrong, unknown, retired and too-short passwords). Secrets: none. Tests: the contract has no runtime to test, so the evidence is `pnpm verify` green with the status map still satisfying every code. The shapes are tested later: each API DTO declares that it implements its contract type, and an end-to-end test asserts each response shape.

## In plain words

- **What it is:** a written agreement, as code, between the website and the server about exactly what each sign-up and sign-in call sends and receives. People never see it. It means the two sides cannot drift apart, and the screens can be built before the server exists.
- **What could go wrong:** the website refuses to compile once the four new error codes exist until it has been taught what to do with each. That is deliberate, and it means the website's change and this one must land together (choice 12). The names are the permanent part: once screens depend on a code name, renaming it is a coordination job.
- **What it costs:** nothing in fees; one small pull request plus a small matching change in the website.
- **What is hard to undo:** the names of the codes and paths, and the limits (15 characters, 128 maximum, six-digit code), because the screens will show them.

## Choices

Each has a number. The owner approved all as written except 12, which the owner ruled as shown there.

| # | Parameter | Decided | Alternatives offered | Why |
|---|---|---|---|---|
| 1 | Paths | As in the table: `/auth/sign-up`, `/auth/email/verify`, `/auth/email/resend`, `/auth/sign-in`, `/auth/sign-out`, `/auth/refresh`, `/auth/recovery/request`, `/auth/recovery/confirm`, `/me` | Flat `/auth/verify-email` and `/auth/resend-code` | Matches the Backend Document for everything except verify and resend, which did not exist there. |
| 2 | Answer for "check your email" | 202 with `{status: "check_email"}` for sign-up, resend and recovery request | 200; 204 | 202 says "accepted", and the body is identical for every email. |
| 3 | Verify success | 200 `{status: "verified"}`, no cookies | 204 | Decided in D-005: the code does not sign the person in. A small body keeps the stored idempotent answer simple. |
| 4 | Person fields | id, name, email, locale | Add created time | Only what a screen needs. |
| 5 | Sign-in validation | Only a missing field or an over-long value gives 400; any other bad password answers the same 401 as a wrong one | 400 for a too-short password | Password rules say nothing about whether an account exists, but the 401 stays identical for every failure. The frontend asked for exactly this (a 401 on sign-in never triggers a refresh). |
| 6 | New codes | The four above | `FORBIDDEN` in place of `ORIGIN_NOT_ALLOWED` | A named code makes a wrong-origin bug easy to find in logs. |
| 7 | Resend and other send limits | A 429 with `Retry-After`, the same for every email | A silent 202 that sends nothing | The counters are keyed by a hash of the email text, not by whether the account exists, so a 429 reveals nothing. A silent 202 would make the person think a code was sent. |
| 8 | Retry-After | Every 429, in whole seconds and never less than 1; the web shows the number the server sends. The clamp and its test go in the PR that first adds identity 429s | None | Already ruled in D-005; the minimum of 1 was added by the amendment below. |
| 9 | Idempotency-Key | Required on sign-up, verify, resend, recovery request and recovery confirm (A-2). Missing, too short or malformed gives 400 `VALIDATION_FAILED` with the field named `Idempotency-Key`; the same key with different content gives 409 | Sign-up and resend only | Matches the approved A-2. |
| 10 | Password handling | The text is normalised to NFC before it is hashed, and length is counted in Unicode code points | No normalisation; counting in UTF-16 units | NIST SP 800-63B-4 (final) asks for NFC before hashing and counts each code point as one character. Without it the same password typed on two devices can fail. I corrected my first idea (NFKC), which an older NIST draft used. The controlling agent confirmed it against the final text. The contract exports the code length and the password limits as constants, and the website must read them from there and count password length in code points. |
| 11 | Recovery link | The token is carried in the URL fragment (after `#`), never in the query string; the page reads it and posts it in the body of the confirm call | Query string | A fragment is not sent to servers, logs or the `Referer`. The page path is the frontend's to name. |
| 12 | The website's compile break | **Ruled by the owner.** One joint pull request, with the controlling agent's ruling. If the combined change would pass 400 changed lines it splits into C-005a (types and limits, existing codes only, backend only) and C-005b (the four new codes and the website's mapping). The website's part only maps the four codes to a message in English and French; no screens. The frontend agent supplies its files first, the owner commits both together, and each agent reviews the other's part before merge | The website's change merged first (cannot compile before the codes exist); the contract merged with the website's type check red (not allowed) | The website's code mapping is written so that a new code fails to compile until it is mapped. |
| 13 | Language constants | `LOCALES` and `Locale` live in the contract; the website switches to them when it reads the person's language | Keep two copies | One definition (C-06). Changing the language preference later needs `PATCH /me`, which is outside C-005. |

## Plan

1. **C-005, one joint pull request, or C-005a and C-005b if it would pass 400 changed lines** (contract files about 250 lines, plus the website's mapping). The frontend agent supplies its files first; then I deliver mine and the commands; the owner commits both together; each agent reviews the other's part before merge. **Waits until the frontend agent is ready.**
2. **Then the I-1 proposal** (module, migrations, config, helpers, retire script), as in P-1.
3. The claim types come in C-006 after the I-2 proposal. Nothing else is built before the owner answers each proposal.

## Needs from the other agent

- **Frontend:** supply its files first; review of this proposal; read the code length and the password limits from the contract and count password length in code points; the website's mapping, to an English and a French message only, for `EMAIL_NOT_VERIFIED`, `CODE_INVALID`, `RECOVERY_LINK_INVALID` and `ORIGIN_NOT_ALLOWED`; reading `AUTH_PATHS`, `NO_REFRESH_AUTH_PATHS` and `Locale` from the contract; confirming that the design's sign-up, code, claim, sign-in and recovery screens fit the shapes above.
- **Controlling agent:** a ruling on choice 12, because it spans two agents' files.

## Not verified

- I have not read the design folder (#49 to #53) or the Frontend document, so the screen flows above come from the directives and the frontend's earlier entries, not from the design.
- I read the website's code at 48b62d0: its error mapping is exhaustive, so the compile break in choice 12 is expected, but I have not tried it.
- The NFC and code-point rules are confirmed against NIST SP 800-63B-4 (final) by the controlling agent; the validator's tests pin them.

## Owner's answer (written by you)

Answer recorded 2026-11-30, copied from the owner's message.

Approved as written: 1 to 11 and 13.
12: approved as one joint pull request, with the controlling agent's ruling.
The combined change stays at or under 400 changed lines; if it would go
over, split it into C-005a (types and limits using existing codes only,
backend only) and C-005b (the four new codes and the website's mapping).
The website's part only maps the four codes to a message in English and
French; no screens. The frontend agent supplies its files first, the owner
commits both together, and each agent reviews the other's part before merge.
Controller note: the NFC normalisation and counting by code point are
confirmed against NIST SP 800-63B-4 (final). The contract exports the code
length and the password limits as constants, and the website must read them
from there and count password length in code points.

Amendment approved 2026-12-07 (owner, on the controller's advice): add the contract constant `EMAIL_CODE_RESEND_WAIT_SECONDS = 60` to C-005, and every 429 `Retry-After` is at least 1 whole second. The clamp and its test go in the PR that first adds identity 429s. No recovery-request wait constant now.

---

]633;E;cat "$f";a7d5c673-0b62-4757-b3ce-befe57a237ba]633;C# Proposal P-1: the identity plan
Date: 2026-11-29 · Updated: 2026-11-30 after the owner's answer · Phase: 1 · Answers directive D-005 (sections 0, 1 and 2, instruction 1) · No code, no pull request for the feature
Status: approved by the owner on 2026-11-30 (answer at the end of this entry). Additions A-1 to A-4 came from that answer; the owner approved them on 2026-11-30 (recorded at the end of this entry), and P-2 follows.

## What

Owners sign up with a name, an email, a password and a language. The email is confirmed with a six-digit code typed on the site, and only then can the person sign in and stay signed in. A signed-in owner can read who they are (`GET /me`), sign out, and recover a forgotten password through an emailed link. The first time a confirmed person signs in, their first world is created and they become its primary owner, without the identity module ever calling the worlds module. Out of scope: phone numbers, second factor, tenants, co-owners, agents, invitations, tags, pricing limits (S-13). There is no self-service recovery for a lost email address in the beta. The security additions (breached-password check, challenge step, an alarm for unusual failed sign-ins) come later as their own proposals (I-6).

This proposal covers the whole plan and the values the owner approved. The auth contract is proposed separately as P-2, after this entry is merged (D-005 section 3).

## Technical implications

### Data model (none of these tables carries a `world_id`)

| Table | Holds | Notes |
|---|---|---|
| `person` | id, `name`, `email` as typed (trimmed), `email_normalised` (unique), `locale` (en or fr), `email_verified_at`, `retired_at` (A-1), `created_at` | Normalising means trim, lower-case, domain to ASCII (Node built-in `domainToASCII`). No removal of dots or `+tags`. No phone column and no phone index. Whether this row exists before the code is entered is settled in the I-2 proposal. |
| `credential` | `person_id` (key), `password_hash` (argon2id, parameters inside the stored string), `changed_at` | Written only when a code is entered (see choice 12). Separate from `person` so a second factor can be added later as another table. |
| `email_verification_code` | id, `person_id` or normalised email, `code_hmac`, `pending_name`, `pending_password_hash`, `created_at`, `expires_at`, `attempts`, `consumed_at` | The code is stored as HMAC-SHA-256 under its own secret over purpose, person and code, never in clear and never as a plain SHA-256. The name and password of a sign-up attempt travel with that attempt's code, so a later attempt cannot replace a pending one. |
| `password_reset_token` | id, `person_id`, `token_sha256`, `created_at`, `expires_at`, `consumed_at` | 256-bit random token stored as SHA-256, single use (I-4). |
| `session` | id, `person_id`, access and refresh token hashes (SHA-256), the previous refresh hash and when it was replaced, idle and absolute expiry, `revoked_at`, reason, `last_used_at` | Tokens are `<session id>.<256-bit secret>`: the id finds the row in one lookup, the secret is compared as a hash in constant time. |
| `security_event` | id, time, kind, `person_id` (may be empty), request id, keyed hash of the address, small structured `detail` (before and after of non-secret fields, C-14) | Append-only: the application role gets INSERT and SELECT only. No email text and no free text. |
| `auth_counter` | key hash, kind, window start, count, blocked until | Failure and send counters in the database, per account and per address (P-06). Keys are keyed hashes, so no raw email or address is stored. |
| `idempotency_key` | key, endpoint, request hash, stored status and body, `expires_at` | See A-2. |

The `world` and membership tables arrive with I-5 under row-level security and get their own proposal. Each migration has a `down()`; the audit SQL must still return zero rows.

### Endpoints (names follow the Backend Document's route map; P-2 fixes the final shapes)

`POST /api/v1/auth/sign-up`, `/auth/email/verify`, `/auth/email/resend`, `/auth/sign-in`, `/auth/sign-out`, `/auth/refresh`, `/auth/recovery/request`, `/auth/recovery/confirm`, and `GET /api/v1/me` (the person only; worlds are listed by `GET /worlds`, because identity may not import worlds). Tokens travel in cookies only, never in response bodies. New error codes are proposed in P-2 (for example `EMAIL_NOT_VERIFIED` 403 and `CODE_INVALID`). `UNAUTHENTICATED` and `RATE_LIMITED` already exist.

### Rules touched

The Standard and the Protocol give the rules below; I read both and the Backend Document after the owner supplied them, and these are the ones that bite this plan.

- **Data and concurrency:** F-02 (unique email; one live code per person), F-03 (CHECK on attempts and expiry), F-04 (attempt and counter updates are one `UPDATE ... RETURNING`), F-05 (one action, one transaction, event included), F-06 (`SET LOCAL` timeouts in every transaction), F-07 (re-check after locking the session row on refresh), F-11 (idempotency, A-2), F-12 (events append-only), F-13 (retire, never delete: A-1).
- **Code:** C-02 and C-03 (DTOs with lower and upper bounds on every field), C-05 (password and code rules are named validators), C-10 (normaliser and rule checks are pure), C-11 (typed errors), C-12 (every lifetime and limit a named constant with its unit), C-13 (responses are DTOs; hashes never leave), C-14 (events say who, what, before and after), C-15 (counter SQL parameterised).
- **Proof and protection:** P-01 (distinct, length-checked secrets), P-02 (argon2id; tokens as SHA-256), P-03 (short sessions; refresh re-checks the person is active, A-1), P-04 (default deny, A-4), P-06 (atomic, escalating, expiring lockout, A-3), P-07 (the sixth sign-in attempt from one address in a minute returns 429), P-08 (new variables in `.env.example` and the README), P-09 and P-10 (a failing-first test per bug; concurrency proved on a real database), P-11 and S-11 (migrations reversible, expand then contract), P-13 (no password, token, email or address in logs), P-14 (pasted evidence).
- **Protocol:** S-01 to S-04 (file names by role, naming, 40-line functions, 300-line files, at most 4 parameters, no default exports), S-05 (UUID ids, `timestamptz`), S-06 (`/api/v1`, one error envelope), S-08 (a line in `docs/DEPENDENCIES.md` for each new dependency, in the pull request that adds it), S-09 (squash merge; scope is the module, for example `feat(identity): ...`), S-10 (at most 400 changed lines), S-12 (unit tests beside the file, database and concurrency tests in `test/`), S-13 (only the allowlisted modules), S-14 (each concept rule has a row, a test named after it and a comment at its enforcement point).
- **Structure rule 4:** `Date.now()`, `Math.random()` and random bytes appear only in `config` and `platform`. I-1 therefore adds a `Clock` and a `TokenSource` in `platform`, injected into identity, so tests are exact.
- **Module door:** identity is the first module under `apps/api/src/modules/identity/` with controller, service, domain (pure), repository and an `index.ts` as its only public door; it imports only `common` and `platform`.

### Dependencies and outside services (S-08)

- **An argon2id library.** Candidates: `argon2` and `@node-rs/argon2`, both native with prebuilt binaries. Before I-1 I check licence, last release, install size and that the prebuilt binary runs on Render's Linux image. I assert none of that here.
- **`cookie`** (jshttp, parsing the `Cookie` header). Alternative: no new package and a small parser I write; I advise against hand-rolled cookie parsing.
- **Resend,** behind an `EmailSender` interface, called with plain `fetch` (no Resend SDK, so no dependency). A fake sender is used in tests and CI. Free plan: 3,000 a month and 100 a day.
- No other outside service. The breached-password check and the challenge step each need a service line of their own in I-6.

### Secrets and config (distinct, at least 32 bytes, checked at boot)

`EMAIL_CODE_SECRET` (verification codes), `COUNTER_HASH_SECRET` (hashes of addresses and emails in counters and events; a different value), `RESEND_API_KEY`, `EMAIL_FROM`, `WEB_BASE_URL` (the site address used in emailed links). Argon2 parameters and all lifetimes and limits are constants in code, not config. The owner sets the values in Render and the GitHub `dev` environment; they are never pasted in chat.

### Tests

Unit tests for hashing, normalising, code and token helpers. Database tests for each migration (up, down, up) and for the counters and code attempts under concurrent requests. Tests that sign-up with a new and with an existing email give the same body, status and timing; the same for sign-in with a wrong password and an unknown email, and for recovery. A route enumeration test that fails on any route with neither `@Action` nor `@Public()` (I see none in `apps/api` at 48b62d0; I-1 proposes where it lives). Each concept rule has a row in the Protocol's rules table and a test named after it (S-14). The real run on dev is pasted for each pull request (P-14).

## In plain words

- **What a person sees:** a sign-up form (name, email, password, language), a "check your email" screen that says the same thing for everyone, an email with a six-digit code in English or French, a code box, then a normal sign-in. They stay signed in; after 14 days without opening the site, or 60 days at the most, they sign in again. If they forget the password they ask for an emailed link. The first time they sign in after confirming, their first world is made for them.
- **If the address already has an unconfirmed account:** the person is told nothing on the page. The email they receive offers two choices: sign in, or claim the address. Claiming means typing an emailed code and then choosing their own password, which cancels the earlier attempt. Each password is tied to the code that activates it, so nobody can swap a pending password by signing up again.
- **What could go wrong for them:** the email can be slow, land in spam, or not arrive if the sending service is down. The free plan stops at 100 emails a day, so on a busy day, or if someone floods the form with fake emails, real people may wait for their code. After many wrong passwords sign-in pauses, for a minute at first and an hour at most, never for good. **There is no self-service recovery if a person loses their email address in the beta;** a written support procedure comes later as its own proposal.
- **What it costs:** nothing in fees on the free plan; a paid Resend plan exists if volume grows. Work: about a dozen small pull requests, each reviewed by the owner before merge.
- **What is hard to undo:** the email-only decision (adding phone later is new work); the cookie names (changing them signs everyone out); what the security log records about people; and any table once real users exist.
- **Why identical answers:** sign-up, sign-in and recovery say the same thing whether or not the email is registered, so a stranger cannot use the forms to find out who has an account. The cost: someone who already has an account learns that only through an email.

## Choices

Numbers as in the owner's answer. "Decided" is what the owner approved.

| # | Parameter | Decided | Owner | Why |
|---|---|---|---|---|
| 1 | Code length | 6 digits | approved | With 5 attempts per code and limited resends, guessing odds are tiny. |
| 2 | Code lifetime | 10 minutes | approved | Long enough for slow email, short enough to limit guessing. |
| 3 | Wrong attempts per code | 5, then the code is dead | approved | Counted in the database before the comparison, so parallel requests cannot exceed it. |
| 4 | Resend limits | 60 seconds between sends; 5 per email per hour; 20 per address per hour; stop sending when the day's count reaches 90 and log an alarm | approved | Protects the 100 a day cap. Addresses are shared on mobile networks, so the per-address limit stays generous. |
| 5 | Password rule | At least 15 characters, up to 128, any characters including spaces, no composition rules, no forced changes | approved | NIST SP 800-63B-4 (final, July 2025) asks for 15 when the password is the only factor. The breached-password check is I-6; until then only length applies. |
| 6 | Argon2id cost | 19 MiB memory, 2 passes, 1 lane, 16-byte salt, at most 2 hashes at once | approved | OWASP's minimum. In I-1 I time it on the dev instance and report. |
| 7 | Access and refresh lifetimes | Access 15 minutes; refresh idle 14 days, absolute 60 days | approved | Short access limits a stolen token; refresh rotates on use. |
| 8 | Tokens and cookies | Opaque random tokens looked up in the database (no JWT). Access cookie `__Host-` prefix, Path `/`, `HttpOnly`, `Secure`, `SameSite=Lax`. Refresh cookie `__Secure-` prefix, Path `/api/v1/auth`, `HttpOnly`, `Secure`, `SameSite=Strict` | approved | Instant revocation, no JWT library, no signing-algorithm pitfalls. |
| 9 | CSRF | `SameSite` plus the API refusing any POST, PUT, PATCH or DELETE whose `Origin` is missing or not in the allowed list. No CSRF tokens | approved | The site and the API share one origin through the `/api` rewrite. Every state-changing call must come from the browser; the contract says so. |
| 10 | Refresh reuse | Each refresh token works once. Reuse within 10 seconds gets 401 and changes nothing; later reuse revokes the whole session and records an event | approved | Cookies are shared across tabs, so only in-flight races can collide. |
| 11 | Sign-out and revocation | Sign-out ends this device; an option ends every device; a password reset revokes every session; no change-password-while-signed-in yet | approved | One database update each. |
| 12 | Existing email at sign-up | **Changed.** The answer is the same for every email and tells the person nothing about the account. For an address with an unconfirmed account, the email offers two choices: sign in, or claim it. Claiming means typing an emailed code, then setting their own password, which cancels the earlier attempt. Each password is tied to the code that activates it, so a later sign-up attempt cannot replace a pending one. Detail in the I-2 proposal | changed | Prevents pre-hijacking without overwriting anyone's pending password. Timing stays the same because every path hashes and the email is sent after the response. |
| 13 | `EMAIL_NOT_VERIFIED` | Sign-in with the correct password but an unconfirmed email answers 403 `EMAIL_NOT_VERIFIED`; a wrong password or unknown email answers the same 401 | approved | Matches the design: "Confirm your email first" only after the right password. |
| 14 | Code failure answers | Wrong, expired, used and unknown all answer `CODE_INVALID`. The design team merges the expired and invalid messages | approved | A separate "expired" would tell a stranger that an unconfirmed account exists. |
| 15 | Security event log | Append-only; kept 12 months; a keyed hash of the address, never the raw address | approved | IP addresses are personal data in many places. |
| 16 | Sign-up fields | **Changed.** Name, email, password and language (en or fr) | changed | Emails follow the site language; the name is stored with the attempt and applied when the code is entered. |
| 17 | First world | Approved in intent, **changed:** created the first time a confirmed person signs in, safe to repeat, so identity never calls worlds. The trigger lives outside identity (worlds or the web); the I-5 proposal gives the detail | approved in intent | Unconfirmed or abandoned sign-ups leave no worlds behind, and the Protocol's module table stays intact. |
| 18 | Email sending | In the background after the response; failures logged at `warn` with no address; the person can ask for a new code | approved | Simple now; an outbox if failures show up. |
| 19 | Sending domain | **Decided.** The subdomain `mail` of the owner's domain; sender name "Assets"; the owner adds the DNS records Resend asks for | decided | Needs only the DNS step from the owner. |
| 20 | pg SSL warning | In the Neon connection strings write `sslmode=verify-full` explicitly | approved | The library already behaves as `verify-full`. The owner changes the secrets; I change nothing before. Check both the migrator and the application strings. |

## Additions from the owner's answer (recommendations; owner answers before P-2)

### A-1 Retire a person (needed for the refresh re-check, P-03)

- **Recommended:** `person.retired_at` and a short reason code. A retired person cannot sign in (same 401 and timing as a wrong password); their refresh is refused and their sessions are revoked at once; sign-up and recovery treat the address as an existing account. Nothing is deleted and history stays (F-13).
- **How it is set:** no HTTP route (no admin surface in iteration 1, S-13). A command-line script like the migration CLI, `person:retire` and `person:reinstate`, run by the owner with the migrator role. Each run writes a security event and, for retire, revokes every session in the same transaction (F-05).
- **Alternatives:** SQL by hand (no event, easy to get wrong); an admin endpoint (needs the access module first).
- **In plain words:** to shut someone out you run one command. They are signed out immediately and cannot sign in; nothing is erased.

### A-2 Idempotency keys on sign-up and resend (F-11)

- **Recommended:** a required `Idempotency-Key` header (at least 16 characters, one fresh random value per attempt from the web client) on sign-up, email resend, email verify, recovery request and recovery confirm. The key is claimed in the same transaction as the work. A repeat returns the stored generic answer and sends no second email; the same key with different content returns 409 `IDEMPOTENCY_KEY_REUSED`. Entries expire after 24 hours. The request hash covers email, name and language and **never the password**, because a fast hash of a password must not be stored; a retry that changes only the password counts as the same request. Stored answers hold no token and no code. The 60-second resend wait still applies.
- **Why verify and recovery too:** a retry after a lost success would otherwise say "invalid code".
- **Waiver request (F-11, sign-in and refresh):** replaying them would mean storing tokens, which P-02 forbids. A retried sign-in makes a second session that expires on its own; refresh retries are covered by the 10-second grace (choice 10). Owner: the backend agent. Expiry: 2027-06-30, reviewed before launch. It goes into `docs/WAIVERS.md` in the pull request that adds those endpoints.
- **Alternatives:** keys on sign-up and resend only, as asked.
- **In plain words:** if a phone loses signal and the form is sent twice, the person gets one email, not two, and sees the same screen.

### A-3 Sign-in lockout (P-06: escalating, expiring, never permanent)

- **Recommended:** failures are counted in the database per account, keyed by a hash of the normalised email so an unknown email behaves the same. Failures older than 30 minutes are forgotten. In a window: 5 failures pause sign-in for 1 minute, 8 for 5 minutes, 10 for 15 minutes, 15 for 60 minutes, the longest pause. During a pause even the right password gets 429 `RATE_LIMITED` with `Retry-After`. The emailed recovery link is never blocked by a pause. Per address: 30 failures in 15 minutes pause that address for 15 minutes, 100 for 60 minutes. A burst guard also returns 429 on the sixth sign-in attempt from one address in a minute (P-07; in-memory, so it is only a burst guard). Code attempts: 5 per code (choice 3), 15 wrong codes per email per hour and 50 per address per hour pause verification for an hour. All are named constants with units (C-12).
- **Alternatives:** stricter steps (3, 6, 8 failures); looser (10, 15, 20).
- **Cost:** a stranger can pause someone's sign-in for up to an hour by guessing; the owner can still recover by email.
- **In plain words:** five wrong passwords pause the account for a minute, and the pause grows to an hour at most. Nobody is locked out for good.

### A-4 Default deny before the access module exists (P-04)

- **Recommended:** the decorators `@Public()` and `@Action(action)` and the action list live in `common` (metadata only). The identity module exports a session guard, registered globally in the app module, the one place allowed to see every module. A route with neither decorator stops the app at boot and fails the route enumeration test. At request time `@Public()` passes and `@Action(...)` requires a valid session and, until the access module exists, nothing more; identity routes use `me.read` and `session.end`. When access arrives, `access.authorize(...)` goes inside the service methods (Protocol) with no change to any decorator.
- **Alternatives:** a temporary `@Signed()` decorator replaced later (churn in every controller); no guard until access exists (breaks P-04).
- **In plain words:** every door is locked unless it is marked. Until the permission module exists, being signed in is the only test, and only on doors that ask for it.

## Plan

Every pull request is at most 400 changed lines (S-10), preceded by its own proposal entry, and merged only after the owner's review with pasted evidence (P-14).

1. **P-2, then C-005:** the auth contract proposal, then its pull request alone in `packages/contracts` (types, new error codes and statuses, the `Idempotency-Key` header, tests). Not started until this entry is merged.
2. **I-1 foundation (3 PRs):** module folder, migrations with `down()`; config secrets, boot checks, `Clock` and `TokenSource`; hashing, code, token and normalising helpers with the Argon2 timing; the retire and reinstate script (A-1).
3. **I-2 sign-up and email code (3 PRs):** `EmailSender` and the Resend and fake adapters; sign-up, claim, verify and resend with the idempotency table; send and attempt limits with the identical-response tests.
4. **I-3 sign-in and sessions (3 PRs):** session guard, `@Public` and `@Action`, cookies and Origin check; sign-in, lockout counters, sign-out and refresh with reuse detection and the active-person re-check; `GET /me` and the route enumeration test. **Not shipped before the `TRUST_PROXY_HOPS` result is recorded.**
5. **I-4 password recovery (2 PRs):** request and email; confirm with revocation.
6. **I-5 the world (2 PRs):** `world` and membership under row-level security; the first world on first confirmed sign-in, triggered outside identity; `GET /worlds`.
7. **I-6 security additions:** each its own proposal.

G2-B closes when I-1 to I-5 are merged, the route enumeration test passes, and the identical-response tests (body, status and timing) pass for sign-up, sign-in and recovery.

## Notes for the controlling agent (document changes)

- The Protocol and the Backend Document list `JWT_ACCESS_SECRET`, `JWT_RECOVERY_SECRET` and `INVITE_TOKEN_SECRET`. Under choice 8 (opaque tokens) the first two do not exist, and `INVITE_TOKEN_SECRET` belongs to the deferred invitation flow. The identity secrets are those listed above.
- The Protocol says only person, credentials, sessions and the world record have no world column. This plan adds verification codes, reset tokens, security events, counters and idempotency keys, all identity-owned and without `world_id`. That sentence needs amending.
- The Protocol's identity rows still say "email and phone", and its module list says collections; both are on your reissue list.
- `GET /me` returns the person only and `GET /worlds` lists worlds, because identity may not import worlds.
- The F-11 waiver request for sign-in and refresh is in A-2.

## Carried from D-005

- **`TRUST_PROXY_HOPS`:** the owner's hops=3 result is still to be recorded, before I-3 ships. Until then address-based counters cannot be trusted, because the probe so far saw a private address class.
- **`db` as a required check on `main`:** ruled yes. The owner changes the setting; I confirm it in my next entry.
- **Known limits stay open:** in-memory throttler (per instance, resets on restart), unthrottled unmatched paths, and the `Retry-After` default of 60. The new counters do not use the in-memory throttler.

## Not verified

- I read `apps/api` at 48b62d0; later commits on `main` (CI changes and design chores) I have not read.
- That a `Set-Cookie` passes unchanged through the Vercel `/api` rewrite on the dev host is untested. I-3 proves it with a real run on dev.
- Render's instance memory is unknown to me, which bounds choice 6.
- Argon2 library licence, release date and prebuilt-binary support are unchecked until I-1.

## Owner's answer (written by you)

Answer recorded 2026-11-30, copied from the owner's message.

Approved as written: 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 13, 15, 18, 20.
5: approved, 15 characters minimum, 128 maximum, spaces allowed.
14: approved. The design team will merge the expired and invalid messages.
16: changed. Sign-up takes name, email, password and language.
12: changed. Sign-up answers the same for every email, and the page tells
the person nothing about the account. If the address already has an
unconfirmed account, the email offers two choices: sign in, or claim it.
Claiming means the person types an emailed code and then sets their own
password, which cancels the earlier attempt. Tie each password to the code
that activates it, so a later sign-up attempt cannot replace a pending one.
Propose the detail in the I-2 proposal.
17: approved in intent. Create the first world the first time a confirmed
person signs in, safe to repeat, so identity never calls worlds. The I-5
proposal gives the detail.
19: subdomain mail, sender name Assets.
Lost email: no self-service recovery in the beta. Propose a written support
procedure later.
Before P-2, add: a way to retire a person (needed for the refresh re-check);
how idempotency keys apply to sign-up and resend; the sign-in lockout numbers
(escalating, expiring, never permanent); how default-deny works before the
access module exists.
I have given you the Backend Engineering Standard, the Environment and
Coding Protocol and the Backend Engineering Document. Read them before P-2,
and add any rule you missed.

A-1 to A-4: approved. Recorded 2026-11-30 from the owner's message "APPROVED", sent after pull request #55 was merged.

---

# Entry B-001
Date: 2026-11-17 · Phase: 1 · Answers directives D-001, D-003 and D-004 · PRs: #7, #8, #10, #11, #12, #13, #14, #16, #23, #24, #26, #29, #30, #31, #33, #34, #38, #41, #42, #43 (all merged); #45 (tests only, open when this entry was written)
Status: ready to send

## 1. Done since the last entry

Instruction report for D-001, D-003 and D-004. Repository state at the time: `main` at 48b62d0.

| Instruction | Report |
|---|---|
| D-001 1. Contracts C-001 to C-004b | **Done.** C-001 #7 (frontend review of record in F-001), C-002 #8, C-003 #10, C-004 #16 (reviewed in F-002), C-004b #23. |
| D-001 2. Bootstrap, config, liveness | **Done.** 2a: #11 config and `.env.example`, #12 logger and request id, #13 validation pipe, #14 error mapping and filter. 2b: #24 Nest bootstrap, request id and `/api/v1/health/live`, #26 helmet, CORS, trust proxy, filter, pipe and the JSON 404. Evidence: dev serves `{"status":"ok","commit":"48b62d0a7e1ccad3569693994904801349090488"}` at `/api/v1/health/live`, the same commit as `main`; `release-dev` run 43759549275 success. Tests: `config.spec.ts`, `error-body.spec.ts`, `error.filter.spec.ts`, `validation.spec.ts`, `health.spec.ts`. |
| D-003 1. Global limiter and per-route mechanism | **Done.** #29, `rate-limit.spec.ts` (100 per minute; a stricter limit is stored on the handler). Dev answers `x-ratelimit-limit: 100`. The end-to-end 429 test was ruled in B-001 review and is in #45 (below). |
| D-003 2. Route logging | **Done.** #30. `route-label.spec.ts` "ignores url and originalUrl even when they carry a secret"; `error.filter.spec.ts` "logs the matched pattern and no query string or path value" (sentinel in the query string and the path). |
| D-001 3. Database platform and `/api/v1/health/ready` | **Done.** #31 (3a), #33 (3b-1), #34 (3b-2), #38 (a 503 from ready logs at `warn`, SQLSTATE only). Evidence: `curl` on dev, 2026-11-17 11:51 GMT, `HTTP/2 200`, body `{"status":"ok","commit":"48b62d0a7e1ccad3569693994904801349090488"}`, `time_total: 8.330295s`. `ci` run 43759470094 on `main`: static, boundaries, unit, web and db all `success`. |
| D-001 4a. Migration CLI, registry, first migration | **Done.** #41, `ci` run 43413515186 success. Owner's local proof, 2026-11-17: `up` applied 0; `down --all` reverted all; `up` applied 1 `RlsHelper1794355200000`; `down` reverted the last one; `up` applied 1 again. Refusals: no URL printed "MIGRATOR_DATABASE_URL is required", exit 1; a bad argument printed `usage: migrate-cli.js up \| down [--all]`, exit 2. |
| D-001 4b. Audit SQL, its test, `ajc_app` helper test | **Done.** #42, `ci` run 43416700767 success. Local `pnpm test:db` as `ajc_app`, 2026-11-17: 4 files, 17 tests passed (`audit.int.spec.ts` 2, `rls-helper.int.spec.ts` 4, `database.int.spec.ts` 9, `health-ready.int.spec.ts` 2). The helper returns NULL when unset and the uuid when set, and `CREATE TABLE` is refused: the `rls-helper` tests. |
| D-004. A 503 from ready logs at `warn` | **Done.** #38. |
| D-004. First deploy of 3a5a29b | **Closed as transient** by the D-004 ruling: Render logged "Timed Out" with no application start line, and the same commit deployed green with no code change. |
| D-004. `TRUST_PROXY_HOPS` debug line | **Done.** #43, `proxy-probe.spec.ts` "logs counts and a class and never an address". Measured on dev at `TRUST_PROXY_HOPS=1`, one request through `dev.ajc-gallery.com`: `xffCount` 3, `ipClass` private. Render's own health checks: `xffCount` 0, private. Recorded only; no conclusion drawn. `TRUST_PROXY_HOPS=1` stays provisional and the probe stays in the code. |
| D-004. Up, down, up, schema compare, audit run and migrate step in CI and `release-dev` | **Not mine; since merged.** Ruled: the controlling agent wires these in a separate PR. At 48b62d0 the `db` job ran only `pnpm test:db` and `release-dev.yml` had no migrate step. `main` now has #44, "ci: migrate up/down/up with schema compare in db job; migrate dev before deploy". I have not seen its runs. |
| D-004. README run steps, variable table, migration and database-test order | **Done.** `README.md` at 48b62d0. |

Tests-only PR #45 (ruled in the B-001 review; 233 added lines in three new files, no source or dependency change · evidence: `pnpm verify` green on the owner's machine, 2026-11-17, 444 tests in 37 files, `eslint .` with no output, "no dependency violations found", "guards: ok", builds of contracts, api and web):
- **`rate-limit.http.spec.ts` (1 test):** a real Nest app with the real `configureApp`, the throttler guard and one route limited to 1 per window. The second request gets 429, the `RATE_LIMITED` envelope, `x-request-id` equal to `requestId`, `Retry-After` as a whole number from 1 to 60, and one log line with the matched route.
- **`stdout-sink.spec.ts` (2 tests):** the exact stdout write, nothing on stderr, and one JSON line through `createLogger`.
- **`health.controller.spec.ts` (6 tests):** the controller called directly, then over HTTP under `/api/v1`: live body, ready 200, ready 503 with the envelope and none of the driver text.
- **CI on #45:** `boundaries`, `db`, `unit` and `web` succeeded. `static` failed at `pnpm audit --audit-level=high` on a new high advisory, picomatch ReDoS (GHSA-fc5q-39xc-vjpf), dev-tooling paths only, no patched version. `typecheck`, `lint` and `guards` passed in the same job. The controlling agent merged waiver W-002. With `main` merged into the branch, `pnpm verify` passed again (444 tests, 37 files) and `gh pr checks 45` printed 7 successful checks and 0 failing: Vercel, Vercel Preview Comments, boundaries, db, static, unit and web.

## 2. Not verified

- **A 429 on dev.** Dev shows the `x-ratelimit-*` headers, but I have not seen a 429 from the deployed API; the end-to-end test runs a local app only.
- **The dev database's migration state.** #44 adds a migrate step before the dev deploy, but I have not seen a run of it, so I do not know whether the first migration is on dev.
- **The third migration-CLI refusal (a URL for a role other than `ajc_migrator`) by hand.** It is covered by `migrator.spec.ts` (superuser and application role refused, value never echoed); it was not in the local paste.
- **`proacl` by hand.** I did not query it. `audit.sql` check 2 reads `proacl` for a PUBLIC `EXECUTE` and returned zero rows.
- **Cold-start time.** One sample only: ready returned 200 in 8.33 s through `dev.ajc-gallery.com`.
- **The migration proof ran on a local Postgres, not on Neon.**
- **The governance documents.** I did not have the Standard, the Environment and Coding Protocol, the Master document, the Backend Engineering Document or the Agent Coordination Protocol. I worked from the rules the directives cite.
- **Where I ran things.** I read the repository from the zip and did not run it; every test result above is from the owner's machine or from CI.

## 3. Blocked or decision needed

- None.

## 4. Proposed contract changes

- None.

## 5. Needs from the other agent

- **From the controlling agent:** D-005 for identity. The ruling on the `TRUST_PROXY_HOPS` measurement, which the owner is finishing (a hops=3 test).

## 6. Rule conflicts and waiver requests

- None requested by the backend. Waiver W-002 (the picomatch audit advisory) is merged by the controlling agent as #46 and expires 2026-12-01.

## 7. Risks noticed

- **The throttler store is in memory.** It is per instance, reset on restart and not shared. A ruling on a shared store is needed before production.
- **The limiter keys on the client address Express reports.** The probe measured a private address class at `TRUST_PROXY_HOPS=1`, so it does not yet show that this is the visitor. The controlling agent's pre-production checklist covers it: choose how to identify the visitor behind Vercel and Render, then measure again, comparing a request through the web host with one straight to the API.
- **Unmatched paths are not throttled.**
- **`Retry-After` defaults to 60 seconds** when the limiter did not set one.
- **The connect timeout is 3 s** (`DB_CONNECTION_TIMEOUT_MS`) against a cold-start sample of 8.33 s. Ruled: it stays, and reopens only if a real timeout shows up.
- **Several files carry stray tab or odd indentation** (`app.module.ts`, `config.ts`, `configure-app.ts`, `error.filter.ts`, `route-label.spec.ts`). No behaviour change. Ruled: tidy only in files a change touches.
- **My own errors this period:** my first draft of this entry did not follow the eight-section entry format, and it wrote "smoke matched the commit" for a `release-dev` run when I had only seen the run succeed. Both are corrected here.

## 8. Owner's notes (written by you)

- Cold-Neon timeout: closed as measured; `DB_CONNECTION_TIMEOUT_MS` stays at 3 s.
- `onInvalid` with a real DTO: moves to the identity slice (D-005).
- Formatting: no formatter tooling; whitespace is tidied only in files that are touched anyway.
- CI wiring (up, down, up, schema compare, migrate step in `release-dev`): the controlling agent's, merged as #44.
- Proxy: provisional. I am finishing the measurement (the hops=3 test) and the result goes to the controlling agent.
- The first local run of the database tests failed because Docker was not enabled in WSL; it is enabled and the proof above passed afterwards.
- #45: `static` is green after W-002; it merges after this entry.
