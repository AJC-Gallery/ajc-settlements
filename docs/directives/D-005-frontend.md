# Directive D-005 → frontend
Date: 2026-11-29 · Answers entries: F-004, and the G1-F evidence report of main at abaeb72 · Amends: D-004-frontend only where this file says so

## 0. Standing rule from the owner (applies to every feature, from this directive on)

**Nothing is built until the owner has approved it.** For each feature the order is:

1. **Proposal.** A short entry in `docs/feedback/frontend-feedback.md` with no code, containing:
   - *What:* the feature in one paragraph.
   - *Technical implications:* files and folders, dependencies, anything that touches the design folder or the shared contracts, tests.
   - *In plain words:* what a person will see and do, what could go wrong for them, what is hard to undo.
   - *Choices:* each open decision with your recommendation and the alternatives.
   - *Plan:* the pull requests, each at most 400 changed lines (S-10), in order.
2. **Owner approval, in writing.** No answer means no work.
3. **Build** only what was approved. A difference goes back to step 1.
4. **Owner review before merge,** with pasted evidence of the real run.

## 1. Rulings

- **F-004 is accepted.** The live checks on `dev.ajc-gallery.com` match the local ones: `/` 307 to `/en`, `/fr` 200, `POST /language` 303 with `Secure; SameSite=lax`, and `/api/v1/does-not-exist` through the rewrite returning the full 404 envelope with a `requestId` equal to `x-request-id`. `pnpm verify` is green on `main` at abaeb72.
- **Gate G1-F is closed.** The `web` check is required and green. Not verified, and carried: browser behaviour, a hung body under real fetch, accessibility and performance, French wording (provisional).
- **The design folder is now in the repository,** committed by the owner as #49 to #53 (18 files). Nothing under `apps/web` imports it yet. Correction to the request that asked whether it was there: the premise was out of date, not your report.
- **Scope now: the public screens only.** The signed-in app stays blank, as the owner decided, until the owner and the design team design it. The existing placeholder under `(app)` stays a placeholder. **Do not style or build any other component.**
- **The design folder is the source** (`design/`, from the pack of 2026-11-27: `README.md`, `DECISIONS.md` top entry, `INTEGRATION.md`). Read them in that order.
- **Decisions settled by the owner:**
  - Owners only sign up. "Owner" is a **fixed tag inside the name field**, not a switch and not pressable. No tenant, co-owner or agent anywhere.
  - Email only, no phone.
  - **Email is confirmed by a six-digit code typed on the site**, not a link. Flow: sign up, check email, enter the code, then **sign in** (the code does not sign the person in). Password reset still uses a link.
  - The sign-in screen offers "Send a new code" for an unconfirmed email, shown only after the correct password.
  - Words: **Property** (the record), **Tags** (French Étiquettes), **Assets** (the app). "Groups" and "Collections" are dropped.
  - Pricing is marketing text only; the Professional card stays disabled; testimonials stay and are marked PLACEHOLDER.
  - Terms and Privacy: one placeholder page shape for both.
  - **Language:** English and French exist for every text, written in the code; the owner reads the French. Existing structure: a `Localised` pair per key in `apps/web/src/copy`, with a test that fails on an empty text. The owner earlier spoke of two JSON files. **Do not migrate yet:** state in your first proposal which you recommend (keep the typed pairs, or move to two JSON files with a key-parity test) and why. The owner decides.
- **Code values come from the backend, not the prototype.** `CODE_LENGTH`, the wait and the password minimum in `public-flow.html` are stand-ins. The Retry-After wait is read from the response header in whole seconds, default 60 only if the header is missing.
- **The design folder is committed** (#49 to #53). In a scratch copy, `guards.sh` and `eslint .` passed with `design/` present, and `pnpm verify:fast` passed on every pull request, so **no exclusion from lint, format or guards is needed today**. In F-P1, state whether you still recommend one (for example for a later formatter or audit), and why. `tokens.py` is held back until it is ported to Node.
- **Two small polish items for the design team,** logged here so they are not lost: on the code screen "Resend" reads as plain text and needs link styling; Verify should look disabled until all boxes are filled, or say why nothing happened.
- **Images:** the PNG originals are committed (they are the only full-quality copies). Ship the WebP files. Every image source reads "Source not recorded. Owner to confirm before release": a release blocker, not a build blocker.
- **Fonts:** self-host Outfit, exposed as `--font-outfit`, through the framework's font loader.

## 2. Instructions, in order

1. **Proposal F-P1 (no code):** how tokens enter `apps/web` from the committed `design/tokens/tokens.css` (the owner has not decided between plain CSS with the tokens file and any other styling approach; recommend one, with reasons); how light, dark and the `data-theme` override work without hard-coding the attribute and without a flash on load; the copy structure question above; whether any exclusion of `design/**` is still needed; the pull-request plan.
2. **After approval, one feature at a time, each with its own proposal first:**
   - **W-1** tokens, fonts, theme control (a switch whose name is its visible text), language control.
   - **W-2** the shared screen shell and the form components the public screens need: field with label, error with icon and words, Show/Hide password at 44 px, the wait message outside its button.
   - **W-3** sign up, the code screen (six boxes, paste, one-time-code autofill, Verify, Resend), email confirmed, sign in with its unconfirmed state.
   - **W-4** forgot password, link sent, new password, expired link.
   - **W-5** Terms, Privacy, not found, error (8-character reference from the 36-character request id).
   - **W-1 and W-2 can start after approval; W-3 and W-4 wait for the auth contract** (below).
3. Keep every accessibility behaviour listed in `INTEGRATION.md` section 6, and confirm in each proposal which of them it touches.

Not now: the signed-in shell, property, unit, tag, Starred, History and Account screens, the style guide, the landing page build in `apps/web`, and French review.

## 3. Contract sequence

- The backend publishes the auth contract in `packages/contracts` first (directive D-005-backend, section 3). W-3 and W-4 build only against those types; no hand-copied shapes.

## 4. Waivers

- None.

## 5. Document changes

- Frontend Document: email only; code confirmation; fixed Owner tag; the design folder as source. I reissue it after F-P1 is approved.

## 6. Next gate

- **G2-F (public screens)** closes when W-1 to W-5 are merged, every state in `INTEGRATION.md` section 3 has a route and a test, the accessibility items are shown, and your entry reports each instruction with pasted evidence.

## 7. Questions back to the owner

- None from me. The choices above are yours to approve in F-P1.

Write your reply as the next entry in `docs/feedback/frontend-feedback.md`. The first entry is Proposal F-P1.
