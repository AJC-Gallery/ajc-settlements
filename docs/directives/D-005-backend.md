# Directive D-005 → backend
Date: 2026-11-29 · Answers entries: B-001 (received in full, with the G1-B evidence report of main at abaeb72) · Amends: D-004-backend only where this file says so

## 0. Standing rule from the owner (applies to every feature, from this directive on)

**Nothing is built until the owner has approved it.** For each feature the order is:

1. **Proposal.** You write a short entry in `docs/feedback/backend-feedback.md` (no code yet) with these parts:
   - *What:* the feature in one paragraph.
   - *Technical implications:* tables and columns, endpoints, rules and Standard IDs it touches, new dependencies or outside services, secrets, tests.
   - *In plain words:* what it means for the owner and for users, in sentences a non-engineer can judge: what a person will see, what could go wrong for them, what it costs, what is hard to undo.
   - *Choices:* each open parameter with your recommended value and the alternatives.
   - *Plan:* the pull requests, each at most 400 changed lines (S-10), in order.
2. **Owner approval, in writing.** The owner answers in the same entry. No answer means no work.
3. **Build** only what was approved. Anything that differs from the approved proposal goes back to step 1.
4. **Owner review before merge,** with pasted evidence of the real run (P-14).

This covers parameters (a code length, a lifetime), new dependencies (S-08), outside services, and anything a user can see.

## 1. Rulings

- **B-001 is accepted.** D-001 instructions 1 to 4, D-003 and D-004 are done, with evidence: `main` at abaeb72, `pnpm verify` exit 0 (37 files, 444 tests), the newest `ci` run green with the `db` job running up, down, up and the schema comparison, the dev migration applied (`RlsHelper1794355200000`, release-dev run 44112866509), and `/api/v1/health/ready` returning 200 on the commit equal to `main`.
- **Gate G1-B is closed.** Two items are carried, not blocking the start of identity:
  - **The `TRUST_PROXY_HOPS` measurement** (the owner's hops=3 test) is still to be recorded. It must be recorded **before I-3 ships**, not before identity starts.
  - **`db` becomes a required check on `main`.** I rule yes. It is a GitHub setting the owner changes; the backend only confirms it in its next entry.
- **The pg SSL warning** in the dev migrate log (modes `prefer`, `require` and `verify-ca` will change meaning in the next major version) is noted. Making the mode explicit is a secret change for the owner; raise it in Proposal P-1 with a recommendation, and do not change it before approval.
- **Known limits stay open and are not forgotten:** the in-memory throttler (per instance, resets on restart), unthrottled unmatched paths, and the `Retry-After` default of 60. Counters for sign-in and code attempts must not rely on the in-memory throttler (section 2).
- **Decisions settled by the owner (identity):**
  - **Who signs up:** owners only. The five user types are visitor, primary owner, co-owner, agent and tenant; only the first two exist now. No tenant, co-owner or agent sign-up, invitation or screen.
  - **Email only.** No phone number anywhere. This replaces the "email and phone" wording in the Backend Document and the Protocol: drop the phone unique index and the phone normaliser.
  - **Verification before any access.** Flow: sign up, check email, enter the code, then sign in. The code does **not** sign the person in.
  - **Email is confirmed by a six-digit code typed on the site, not a link.** Password reset stays a link.
  - **Email provider: Resend,** sending from a subdomain of the owner's domain. The free plan allows 3,000 a month and 100 a day. Put it behind a small interface so it can be replaced.
  - **Names:** the internal word stays `asset` for the record; the labels say Property. "Collections" becomes **tags** everywhere, including the Protocol's module name and the `guards.sh` allowlist. Nothing for tags is built now (S-13).
  - **Pricing:** marketing text only. No entitlements module, no limit anywhere in the API.
- **Rate-limit shape stays:** 429, code `RATE_LIMITED`, `Retry-After` in whole seconds. The web shows the number the server sends.
- **Security additions the owner accepted** (each is its own proposal, section 2):
  1. a breached-password check at sign-up and reset;
  2. failure counters kept in the database (per account, per address) and one alarm for an unusual rise in failed sign-ins;
  3. a challenge step (such as Turnstile) shown only after repeated failures;
  4. limits on sending codes and on code attempts, per email and per address;
  5. the `TRUST_PROXY_HOPS` measurement before launch.
- **Hashing, for the proposal to confirm:** passwords with argon2id (bcrypt only if you show a reason). Random tokens as SHA-256 of the token. **The six-digit code is not stored as a plain SHA-256:** it is stored as a keyed hash (HMAC with its own server secret) bound to the person and the purpose, single use, with a short life and a low attempt limit, because six digits can be reversed in well under a second.

## 2. Instructions, in order

1. **Proposal P-1: the identity plan (no code).** It covers:
   - the data model: person, credential, email-verification code, session, security event; which have no `world_id` (they have none, per the Protocol);
   - secrets and config: new variables, distinct and length-checked at boot (P-01); the verification-code secret is its own;
   - your recommended values, with alternatives, for: code length (owner's lean 6), lifetime (10 minutes), wrong attempts per code (5), wait before resend (60 seconds), password rule (NIST-style: minimum length, long passwords allowed, no composition rules), argon2 cost, access and refresh lifetimes, idle and absolute limits, cookie flags and CSRF handling, refresh-token reuse detection, sign-out-everywhere and what a password change revokes;
   - whether sign-in with a correct password but an unconfirmed email returns 403 `EMAIL_NOT_VERIFIED` (the design shows "Confirm your email first" only after the correct password);
   - what happens on sign-up with an email that already exists (it must look the same; the person gets an "already registered" email instead of a code);
   - a **security event log** (sign-ins, failures, code sends, password changes), kept apart from property history; whether it is append-only;
   - the list of features below, with a pull-request plan for each.
2. **After P-1 is approved, one feature at a time, each with its own proposal first:**
   - **I-1** identity foundation: tables, migration with `down()`, email normalisation, hashing helpers, config secrets.
   - **I-2** sign-up and email code: sign up, verify, resend; the Resend adapter; limits on sends and attempts.
   - **I-3** sign-in, sessions, sign-out, refresh, `GET /me`; DB-backed lockout counters (P-06).
   - **I-4** password recovery by link.
   - **I-5** the world: creation of a person's first world and their primary-owner membership. **Open:** at sign-up or at verification. Propose, do not decide.
   - **I-6** the security additions 1 to 4 above, each as its own proposal (a breached-password check and a challenge step each involve an outside service, so each needs a dependency or service line).
3. **The `TRUST_PROXY_HOPS` measurement** from D-004, done before I-3 ships. The in-memory throttler keeps its known limits (per instance, resets on restart); code and password attempt counters must not rely on it.

Not now: tags, assets, units, history, stars, tenancies, money, documents, pricing, agents; phone; second factor (a later seam); any tenant, co-owner or agent flow.

## 3. Contract sequence

- The auth contract goes into `packages/contracts` as its own PR **before** any implementation, so the frontend can build against types: request and response shapes for sign-up, verify, resend, sign-in, sign-out, refresh, `/me`, recovery request and confirm; the stable error codes (for example `EMAIL_NOT_VERIFIED`, `CODE_INVALID`, `CODE_EXPIRED`, `RATE_LIMITED`); and which responses carry `Retry-After`. It is a proposal first like any feature.

## 4. Waivers

- None granted. Any need to bend a rule is a waiver request in the proposal, with an owner and an expiry.

## 5. Document changes

- Backend Document and Protocol: email only; code verification; collections renamed tags. I reissue them after P-1 is approved.

## 6. Next gate

- **G2-B (identity)** closes when I-1 to I-5 are merged, the route enumeration test shows every identity route declared, the identical-response tests pass for sign-up, sign-in and recovery (body, status and timing), and B-00x reports each instruction with pasted evidence. I-6 may follow.

## 7. Questions back to the owner

- None from me. The values above are yours to approve in P-1.

Write your reply as the next entry in `docs/feedback/backend-feedback.md`. The first entry is Proposal P-1.
