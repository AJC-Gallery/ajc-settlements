# Proposal F-P2: the public screen shell and the form building blocks (W-2)
Date: 2026-12-08 · Phase: 1 · Answers directive D-005 (section 2, instruction 2, W-2) · No code
Status: approved with changes by the owner on 2026-12-10 (answer at the end of this entry). Nothing is built until the lint plugins and the web layering rules are on `main` (the controller's work, F-P1 choice 10).

## What

Build the frame every public screen sits in, and the form pieces the sign-up, code, sign-in and reset screens will share: the header bar (logo, language pill, Dark switch), the navy card, the footer, a field with its label and error, the password field with Show and Hide, the action and text buttons, and the wait message that sits outside its button. No screen is built here. W-3 to W-5 use these pieces. The signed-in area stays blank and unstyled.

## What I read

`design/screens/public-flow.html` (the style block and the markup of the shell, sign-up, sign-in, forgot and code screens), `INTEGRATION.md` sections 2, 4 and 6, and the W-1 code on `main`. I have not read the rest of the prototype script (code-box paste behaviour, toast), which belongs to W-3.

## Technical implications

### Pieces and where they live

| Piece | Folder | Notes |
|---|---|---|
| Screen frame: header bar, main card area, footer | `components/ui` | Takes the header tools as props, so it imports no feature. The public layout passes `LanguageSwitch` and `ThemeSwitch`. |
| Card (navy gradient surface) | `components/ui` | Tokens only |
| Icons: error, success, mail | `components/ui` | Three small inline SVG components, no package |
| Screen heading | `components/ui` | `h1` with `tabIndex={-1}`, focused on mount (INTEGRATION section 6) |
| Field: label above, input, optional trailing item, error | `components/ui` | Wires `htmlFor`, `aria-invalid` and `aria-describedby` |
| Field error: icon plus words | `components/ui` | Never colour alone |
| Password field with Show / Hide | `components/ui` | 44 px target, one state signal |
| Action button (primary) and text button | `components/ui` | A variant exists only when a screen uses it |
| Wait message and countdown | `components/ui`, `lib/countdown.ts` | Message sits outside the button, `role="status"` |
| Texts | `copy/shell.ts`, `copy/forms.ts`, `copy/fill-text.ts` | English and French pairs; labels reach the components as props |

- **Layers.** `components/ui` imports only `lib`; labels arrive as props, so nothing there imports `copy` or a feature. The layout in `app` wires copy and features to the frame.
- **Size rule.** Every function is at most 40 lines, JSX included, so each piece is small. If one cannot be split sensibly I raise it and do not disable the rule.
- **No `all: unset`.** The prototype resets buttons that way, which also removes the focus outline. I set the properties explicitly so the focus ring is kept.
- **Focus rings on the card.** `base.css` draws the ring in `--color-focus`, meant for the cream ground. On the navy card `INTEGRATION.md` section 2 says controls use `--color-focus-on-navy` and inputs use the coral `--color-coral-on-navy-text`. Each component sets its own, and a CSS test checks it.
- **Countdown.** The prototype subtracts one per tick, and background tabs slow timers. The wait counts down from a deadline time, so the number stays right. The pure arithmetic lives in `lib/countdown.ts` with its own tests; the hook is a thin layer over it.
- **Plurals and placeholders.** A small tested helper fills named placeholders (it fails on a missing or unused one), and a plural form uses `Intl.PluralRules`, as approved in F-P1 choice 7. "1 second" and "2 seconds" both read correctly, in French too.
- **Other things W-2 settles from the F-P1 list:** the safe-area padding with `viewport-fit=cover` (deferred from W-1b), the header spacing, replacing the name "AJC Settlements" with "Assets" in the name and heading copy only, and extending the token guard so it scans every `*.module.css`.
- **No new package.** Testing uses the four packages already added.

### Public home until W-3

`/en` and `/fr` keep a placeholder (the name "Assets" and today's one-line description) inside the card. W-3 decides whether the home becomes the sign-up screen. Real landing wording comes with the landing build, which is not now.

## In plain words

- **What you will see:** the public pages get a header with the Assets logo on the left and the language pill and Dark switch on the right, a navy card in the middle with a heading, and a small footer. It looks like the design's frame, but the card holds only the placeholder text. The form pieces cannot be seen on any page until W-3.
- **What could go wrong:** pieces that no page uses yet can drift from what the screens need, which is why each piece is shaped from the prototype's markup and tested on its own. The countdown and focus code use browser timers and are the part most likely to hide a mistake; that is why this waits for the lint plugins.
- **What is hard to undo:** the folder and prop shape of `components/ui` is used by every later screen. Colours, spacing and texts are cheap to change.
- **Cost:** no fees and no new package. Three small pull requests.

## Choices

| # | Question | Recommend | Alternatives |
|---|---|---|---|
| 1 | Pull requests | W-2a shell, W-2b fields, W-2c buttons and wait | One large pull request (over 400 lines); more, smaller ones |
| 2 | Show / Hide signal | The visible label changes ("Show" to "Hide", "Afficher" to "Masquer") and `aria-pressed` is not used | A constant "Show password" with `aria-pressed` |
| 3 | Where the frame lives | A slot-based frame in `components/ui`, wired in the public layout | A `features/public-shell` feature |
| 4 | Error announcement | Each field error is linked by `aria-describedby`, focus moves to the first invalid field, and a form-level error uses `role="alert"` | Every field error as `role="alert"` (noisy when several appear) |
| 5 | Heading focus | Focus the `h1` on every screen mount, without scrolling, as the design says | Only on client-side navigation |
| 6 | `/en` content until W-3 | The placeholder inside the card, renamed to "Assets" | Redirect `/en` to a sign-up path now (needs W-3) |
| 7 | Seeing pieces no page uses yet | Tests plus a local, uncommitted preview page I give you for screenshots; you delete it before staging, and `git status` must not list it | Tests only; or a committed preview route (adds a route nobody asked for, not advised) |
| 8 | Icons | Three inline SVG components | `lucide-react` (a package, more than three icons would use) |
| 9 | Viewport | `viewport-fit=cover` with safe-area padding, arriving with the frame | Keep the default viewport |
| 10 | Token guard | One test scanning every `*.module.css` for raw colours and sizes and undeclared tokens | Keep a guard per file |

## Plan

Each pull request is at most 400 changed lines, lockfile excluded (S-10). Estimates are mine and unmeasured. Each is shown to you with its code before you commit and again before you merge.

| Step | Pull request | Adds | Lines |
|---|---|---|---|
| W-2a | Shell | Frame, card, icons, screen heading, shell copy, layout wiring, "Assets" rename, viewport and safe-area, generalised token guard, tests | about 330 |
| W-2b | Fields | Field, field error, password field, forms copy, tests | about 340 |
| W-2c | Buttons and wait | Action and text buttons, wait message, countdown (lib and hook), placeholder and plural helper, tests | about 380; the one most likely to split |

**Evidence I will ask for:** `pnpm verify` each time; built-server `curl` of the frame landmarks (`header`, `main`, `footer`) and the heading on `/en` and `/fr`, with `/worlds/abc` unchanged; for W-2a a browser re-check of six rendered text pairs on the card (text on the card, soft text, the coral link, the error text, the field border and the placeholder); screenshots from the preview page for W-2b and W-2c, with the preview file removed before staging; and the same hand checks as before for keyboard use and reduced motion.

## Accessibility items touched (`INTEGRATION.md` section 6)

- **Real labels above every field:** the Field piece.
- **Errors with icon, words and a role:** the field error and the form-level error.
- **Focus moves to the heading on every screen change:** the screen heading. The first code box is W-3.
- **44 px targets:** Show / Hide, the buttons and the language and theme controls.
- **Keyboard use and visible focus rings:** every piece, with the card's own ring colours.
- **Contrast:** text on the card, checked in a browser in W-2a.
- **Reduced motion:** the buttons' hover and press movement and the heading entry use durations from the tokens, which are 0 under reduced motion.

## Not verified

- **Screen reader and other browsers:** none used. The Show / Hide announcement and the error announcements are designed from the standard patterns and untested by ear.
- **The prototype's remaining script:** code-box paste, one-time-code autofill and the toast are read at W-3.
- **French wording:** every new French text is mine and unreviewed.

## Needs from the other agent

- **Controller:** the lint plugins and the web layering rules on `main`, the precondition for building. The `cross-spawn` waiver retires on or after 2026-12-13.
- **Design team (via the owner):** the visible on/off cue for the Dark pill; whether the Resend control is a link-styled text button, as W-2c would build it; and the Verify disabled look, which W-3 needs.
- **Owner:** the French of the new texts, before release.


## Owner's answer (written by you)

Answer recorded 2026-12-10, copied from the controller's and owner's message.

Choices 1, 3, 4, 6, 8, 9 and 10: approved as recommended.
Choice 2: approved, and the accessible name must start with the visible text ("Show password", "Hide password"), with a test.
Choice 5: changed. Focus the `h1` on a screen change, not on the first load of a page.
Choice 7: approved, and the preview path goes in `.git/info/exclude` first.
Nothing is built until the lint plugins and the web layering rules are on `main`.

## Agent's reading of the answer (not the owner's words)

- **Show / Hide (choice 2):** the visible text stays "Show" and "Hide" ("Afficher" and "Masquer"). The accessible name is "Show password" and "Hide password" ("Afficher le mot de passe" and "Masquer le mot de passe", French unreviewed), and `aria-pressed` is not used. A test checks that each name begins with its visible text, ignoring case, as for the language switch.
- **Heading focus (choice 5):** a small client piece in the public layout watches the path. After a client-side navigation it moves focus to the screen's `h1`, without scrolling. It does nothing on the first load of a page. Changes inside one route, such as the states of the code screen, are decided in W-3.
- **Preview page (choice 7):** the preview lives in a folder that is excluded before the file exists. Brackets are special in ignore patterns, so the line must be `/apps/web/src/app/(public)/\[locale\]/w2-preview/`. In my sandbox the unescaped form did not ignore the folder and the escaped form did, so I will check the pattern with `git check-ignore -v` once the folder exists. `git status` must list nothing for it, and the file is deleted before staging.
- **Everything else** is built as proposed, and nothing is built until the controller's lint plugins and layering rules are on `main`.

---

# Entry F-005
Date: 2026-12-10 · Phase: 1 · Answers directive D-005 · PRs: #60, #63, #65, #68, #70
Status: ready to send

## 1. Done since the last entry

Every line below names the pull request and the output you pasted from a real run (P-14).

- **Instruction 1, Proposal F-P1: done.** Written, approved in writing by the owner on 2026-12-01 (choices 1 to 12), merged as #60 and recorded with the owner's answer. The approved choices are the ones the later pull requests follow.
- **Instruction 2, W-1a (tokens, Outfit font, base styles): done, #63.**
  - **Size:** 8 files, counted 169 lines (167 added, 2 deleted). `tokens.css` is excluded as a generated file and the 93-line licence is counted, as ruled.
  - **Local:** `pnpm verify` exit 0, 40 files and 476 tests. Built-server `curl`: the variable class on `<html>`, the tokens stylesheet on `/en` and none on `/worlds/abc`, the font served as `200 font/woff2 32292 bytes`, `Segoe UI` intact in the built CSS (`grep -c` printed 1).
  - **Browser:** the owner's screenshot of `/en` in dark mode shows the navy ground and the Outfit font.
  - **CI and live:** 7 checks green. After the deploy, dev showed the class on `<html>` and `/worlds/abc` without a class or stylesheet; the font file answered `200 font/woff2 32292 bytes` at the live path `/_next/static/immutable/media/...`.
- **D-1 (Next 16.4.3 to 16.4.6): done, #65.** Proposed and approved first. After the bump the audit lists 4 findings (2 moderate minimatch, 2 high `cross-spawn`) and no Next finding. `pnpm verify` exit 0 (476 tests), built-server checks as for W-1a, 7 checks green. The owner committed this one on the controller's approval.
- **Instruction 2, W-1b (Dark switch, remembered choice): done, #68.**
  - **Size:** 13 files, counted 310 lines (306 added, 4 deleted). Four test packages with exact versions older than two weeks: jsdom 30.1.3, @testing-library/react 16.3.3, @testing-library/dom 10.4.2, @testing-library/user-event 14.6.8. `pnpm audit --audit-level=high` exit 0.
  - **Local:** `pnpm verify` exit 0, 42 files and 495 tests (the controller's run on the rebased tree: 43 files and 504 tests). Built-server `curl`: the theme script is in `<head>` before `<body`, the switch renders `Dark` and `Sombre` with `aria-checked="false"`.
  - **Browser (owner):** dark first paint with the filled pill, the choice kept after reload, a clean console, keyboard use with a visible focus ring, and reduced motion read from DevTools (body `0.3s, 0.3s` to `0s, 0s`, switch `0.2s, 0.2s` to `0s, 0s`).
  - **CI and live:** 7 checks green; the live check matched the local run and was accepted by the controller.
- **Instruction 2, W-1c (language switch as the designed pill): done, #70.**
  - **Size:** 4 files, counted 184 lines (178 added, 6 deleted), no package change.
  - **Local:** `pnpm verify` exit 0, 44 files and 517 tests (+1 file, +13 tests). Built-server `curl`: `/en` and `/fr` show the pill markup (group named `Language` or `Langue`, `EN` and `FR` with the full names as `aria-label`, `aria-current` on the current one); `/worlds/abc` keeps the plain markup, one distinct stylesheet and `0` token declarations in it. The language `POST` answers `303` with the cookie.
  - **Browser (owner):** screenshots of `/en` in dark and light and of `/worlds/abc`; the owner reports the keyboard, language click, JavaScript-disabled and placeholder checks as working.
  - **CI and live:** 7 checks green; the live `curl` matched the local run and the controller accepted it.
- **Not done:** W-1d (the `Locale` constant from the contract) waits for the joint C-005 pull request. The owner has signalled its start; I supply my part (the mapping of the four new error codes) when told, after asking for the current files. W-2 to W-5 are not started. Proposal F-P2 for W-2 is the next entry in this file, approved with changes by the owner on 2026-12-10.
- **Housekeeping:** the branch list shows only `main`. The stash check showed the stashed theme and backend files identical to `main`. The controller and the owner have decided the stash is to be dropped, because it holds nothing `main` lacks.

## 2. Not verified

- **French wording.** "Sombre" is my wording and is unreviewed. All French text in the app is provisional until the owner reads it.
- **Screen reader.** No screen reader was used. My reason for `aria-current="true"` on the language buttons rests on how it should be announced, not on listening.
- **Focus rings on dev.** On 2026-12-10 the owner checked by eye on dev that Tab shows a visible ring on `EN`, `FR` and Dark. No screenshots were taken, so this is the owner's report and not captured evidence. A CSS test checks the rule that raises the focused button above its neighbour.
- **Other browsers and real devices.** Everything was checked in Chrome on one laptop.
- **Blocked storage in a real browser.** Covered by unit tests only.
- **Contrast of rendered text.** The design's 114 checks are computed from token values. A browser re-check of the pairs on the card is planned for W-2.
- **Hydration messages.** Only the production build was run in a browser, which shows red errors but not Next's detailed hydration messages. None appeared.

## 3. Blocked or decision needed

- **W-2 build is blocked** until the lint plugins (React hooks, accessibility, Next) and the web layering rules in dependency-cruiser are on `main`. That is the controller's work, promised in D-001 section 3 and made a precondition in F-P1 choice 10. Decided by the owner: option A, wait, because W-2 adds the first components with effects and timers, where hooks mistakes are likely.
- **The Dark pill has a fixed label and shows its state only by fill.** Decided by the owner: option A, keep the fixed label and ask the design team for a visible on/off cue (a check mark or "On"), added to the design fix list. A changing label would give a screen reader two signals for one state.
- **The `cross-spawn` waiver** is retired on or after 2026-12-13, when 7.1.2 passes the two-week rule. The lockfile update is the controller's.

## 4. Proposed contract changes

None. The two items I asked for in F-P1 are approved as the P-2 amendment, recorded in #69, and go into the joint C-005 pull request: a contract constant for the resend wait, and a guarantee that `Retry-After` is at least 1 second. W-3 reads both from the contract and invents no number.

## 5. Needs from the other agent

- **Controller:** the lint plugins and the web layering rules on `main` (precondition for W-2); the `cross-spawn` lockfile update on or after 2026-12-13; the two moderate minimatch findings, which do not gate CI. If a Content-Security-Policy is ever planned, tell me first: the theme script is inline and would need a hash.
- **Backend:** nothing open. The resend constant and the `Retry-After` guarantee arrive with the joint C-005 pull request.
- **Design team (via the owner):** a visible on/off cue for the Dark pill (on the design fix list); header spacing, which W-2 settles; and the two polish items already logged in D-005 (Resend link styling, Verify disabled until the boxes are filled). The claim screen and the "code expired" state stay out of every W item, as ruled.

## 6. Rule conflicts and waivers

None requested. `cross-spawn` stays under W-003, which is the controller's. Deviations from what I proposed, each approved before it was committed:
- **`aria-current="true"` instead of `aria-pressed`** on the language buttons, which differs from the prototype and from F-P1. The buttons reload the page and are not toggles.
- **A new `appearance` option on `LanguageSwitch`** (default plain), so the signed-in placeholder keeps its plain look. The placeholder now links one small stylesheet of about 1 KB that it never applies.
- **`--field-border-width` (1.5 px)** for the switch and pill borders, because there is no 2 px token; the prototype used 2 px.
- **`viewport-fit=cover` is deferred to W-2**, with the safe-area padding it needs.

## 7. Risks noticed

- **Two copies of `tokens.css`**, kept equal by a test. A changed design file turns the test red until one `cp` refreshes the copy.
- **An inline script** for the theme. If a Content-Security-Policy is ever added it needs a hash.
- **Terminal paste artifacts.** The owner's terminal sometimes drops a space when copying output or pasting long lines. Files are checked by SHA-256, and a missing space in a display is checked against the file before it is called a defect.
- **My own mistakes, corrected in the pull requests and chat:**
  - **F-P1 script order:** it said the theme script would come before the stylesheet link; the build puts the stylesheet first, still before the page body.
  - **Font path:** I assumed the local `/_next/static/media` path for the live site; the live build uses `/_next/static/immutable/media`, which made my first live font check wrong.
  - **Audit guess:** I guessed the audit's high finding was dropped by my lockfile; it was new advisories.
  - **Placeholder stylesheet:** I expected 0 stylesheets on the placeholder for W-1c; the shared component brings 1.
  - **Patch size:** I said the parked install patch was about 80 lines; it was 908.
  - **Stale server:** a stale local server looked like a styling failure; servers are now stopped before every build.

## 8. Owner's notes (written by you)

On 2026-12-10 the owner checked on dev by eye that Tab shows a visible focus ring on `EN`, `FR` and Dark. No screenshots were taken; this is the owner's report, not captured evidence. Dark pill: option A, keep the fixed label and ask the design team for a visible on/off cue (added to the design fix list). W-2 build waits for the lint plugins and layering rules (option A).

---

# Proposal F-P1: tokens, theme, font, copy and the plan for the public screens
Date: 2026-12-01 · Phase: 1 · Answers directive D-005 (section 2, instruction 1) · No code, no pull request for the feature
Status: approved by the owner on 2026-12-01 (answer at the end of this entry). W-1a, W-1b, W-1c and W-1d are approved, one pull request at a time, each shown to the owner with its code before commit and again before merge; W-1b splits if it would pass 400 changed lines. W-1a goes first; the joint C-005 pull request starts when the owner signals; W-1d waits for it.

## What

Bring the committed design into `apps/web` for the public screens only: the design tokens, the Outfit font, light and dark themes with a remembered choice, and the two header controls (theme switch and language switch). This entry settles what D-005 asked (styling approach, how the tokens file enters, light and dark without a flash, the copy structure, whether `design/**` needs an exclusion, the pull-request plan) and two things it raised (the font source and the component test tooling). It builds no screen. The signed-in app stays blank and unstyled. It also lists where the design prototype and the approved auth contract (P-2) do not fit yet, so those gaps are decided before W-3.

## Technical implications

### What I read

D-005, the design folder (`README.md`, `DECISIONS.md`, `INTEGRATION.md`, `tokens.css`, `contrast.md`, `copy-master.md`, `public-flow.html`), the copies you sent of `eslint.config.mjs`, `.dependency-cruiser.cjs`, `scripts/guards.sh` and `docs/DEPENDENCIES.md`, and the backend's P-1 and P-2. Not read: `design/landing/`, `design/assets/`, `tokens.py`, and any file of `apps/web` at 09245b0. `git-log.txt` arrived empty (0 bytes), see Not verified.

### Styling (choices 1, 2 and 3)

- **Approach.** Plain CSS. The tokens are already CSS variables. Each component has a CSS Module (`*.module.css` beside it, built into Next, no package and no build plugin). One `base.css` sets the page ground, text colour and font on `body`.
- **Why.** The design says its tokens work either way; plain CSS ports the prototype's rules almost as written; there is no new dependency (S-08); it avoids the long utility strings the Frontend document criticised in the legacy app; and there is no Tailwind mapping to keep in step with `tokens.py`.
- **Names.** Class names are camelCase so they read as `styles.fieldError`; file names are kebab-case (S-01). `docs/DEPENDENCIES.md` loses the line "CSS approach: none yet" and gains the chosen approach.
- **How `tokens.css` enters.** A committed copy at `apps/web/src/styles/tokens.css`, byte for byte `design/tokens/tokens.css` (193 lines, LF). A unit test reads both files and fails on any difference (line endings normalised). When the design team regenerates the file the build goes red until one `cp` refreshes the copy. The copy is never edited by hand. `styles/` is not in the Frontend document's folder list; I add it for the two global CSS files (alternative: `components/ui/`).
- **Where it applies.** Only the `(public)/[locale]` layout imports the two files. The `(app)` layout imports neither, so `/worlds/[worldId]` stays exactly as it is. The two groups have separate `<html>` roots, so moving between them is a full page load and the public CSS should not leak; the built HTML of both pages will show it.

### Light and dark without a flash (choice 4)

- **Colours.** `tokens.css` already does them: light by default, dark from the system unless `data-theme` is `light` or `dark`. The attribute is never written in markup.
- **The script.** A small inline script in `<head>` (a constant in `features/theme`, rendered by the public layout) runs before the first paint. It reads one `localStorage` key and, only if the value is `light` or `dark`, sets `data-theme` on `<html>`. With no stored choice there is no attribute and the system decides. It is wrapped in try/catch: blocked storage means the system theme and no memory, never an error.
- **Static pages stay static.** `/en` and `/fr` stay prerendered. Reading a cookie on the server would make them dynamic and slower, which is why the choice lives in `localStorage` and not in a cookie.
- **Hydration.** `<html>` gets `suppressHydrationWarning`, because the script adds an attribute React did not render. That is the usual fix; a clean browser console in the dev run will confirm it.
- **Meta.** `<meta name="color-scheme" content="light dark">` and `viewport-fit=cover` come from Next's `viewport` export, as in the prototype.
- **The switch.** `role="switch"`; its visible text is its name ("Dark", French "Sombre"); `aria-checked` is set after hydration from the real current theme. The filled look when on is done in CSS with the same selectors as the tokens, so a visitor whose device is dark sees no change after load. Clicking writes the key and the attribute. It is binary: once chosen, later system changes no longer apply (as in the prototype).
- **Later.** If a Content-Security-Policy is ever added to the web host, this inline script needs a hash or nonce. None exists that I know of. Reduced motion is already in `tokens.css` (durations 0, animations off); I add no motion.

### Font (choice 5)

- **Loader.** `next/font/local` with one committed variable woff2 file (Latin subset; English and French are covered, to be shown by a glyph check in W-1a), exposed as `--font-outfit`.
- **Where the class goes.** The class that defines the variable goes on `<html>`, not `<body>`. `tokens.css` reads `var(--font-outfit)` on `:root`, and a variable defined on a descendant is invisible there, so the font would silently not apply.
- **Why local.** `next/font/google` downloads at build time, so every `pnpm verify` would need Google reachable, and your network has timed out on registries. A committed file never needs the network and cannot change under us. It is binary, so it counts as 0 lines in the pull request size.
- **Source and licence.** You run one `curl` I give for a pinned release of the Fontsource build of Outfit (I choose and check the version when I write W-1a). I record version, URL, SHA-256 and the licence in `docs/DEPENDENCIES.md` as an asset line. The licence should be SIL Open Font License 1.1; I confirm it from the file's own text, not from memory.

### Copy (choices 6 and 7)

- **Structure.** Keep the typed `{ en, fr }` pairs. The compiler refuses a text that lacks a language, where a JSON parity test only notices when it runs. Both languages sit side by side. There is no loading step, so it works in server and client code. The existing six copy files and three specs stay. Costs: French is read in TypeScript files and not in one `fr.json`, and a translation tool would expect JSON. For your French review I can produce a plain table (key, English, French) from the pairs on request, without any tooling.
- **No double download.** Client components receive their texts as props from the server page (`pickText` runs on the server), so both languages do not ship to the browser for every screen.
- **New copy files** (theme, auth, errors, legal) are added to `COPY_MODULES` in `copy.spec.ts`; that test fails if one is forgotten.
- **Placeholders and counts.** `copy-master.md` uses `{n}`, `{email}` and `{reference}`, and "in {n} seconds" must read "1 second" when the server sends `Retry-After: 1`. I propose a small tested helper in `copy/` that fills named placeholders (failing on a missing or unused one) and a plural form for the few counted texts, using `Intl.PluralRules` (built in, no package). It is built in W-2 when first used, and decided here because it shapes every wait message.

### design/** exclusion (choice 8)

Not needed today.
- **ESLint:** its project rules cover `.ts` and `.tsx`, and `design/` has none.
- **Guards 1 and 2:** they scan `apps/*/src` and `packages/*/src` only.
- **dependency-cruiser:** it runs on `apps`.
- **The one guard that does reach `design/`** is the line-ending check (guard 5, all tracked files). It passed for #49 to #53. A Windows-written regeneration of `tokens.css` could trip it; the fix is the line endings, not an exclusion.
- **When I would revisit:** when a formatter is added, or when `tokens.py` is ported to Node inside `design/` (ESLint would then lint the port, and its `no-console` and `process.env` rules would apply).

### Tests, lint and boundaries (choices 9 and 10)

Facts from the copies you sent:
- **ESLint** sets 40 lines per function, 300 per file, 4 parameters, no default exports, no `console`, no `any`. `max-lines-per-function` is off only for `**/*.spec.ts`, `**/*.test.ts` and `test/**/*.ts`, so it applies to every `.tsx` file, JSX included. Components must therefore be small; the design splits naturally into field, password field, form and so on. If one cannot be split sensibly I raise it and do not disable the rule.
- **Not in the lint file I was sent:** rules for filenames and naming (S-01, S-02), React hooks, accessibility, and Next. I follow S-01 and S-02 by hand.
- **dependency-cruiser** has four rules (cycles, web against api, api against web, contracts standalone), and its comment says the per-module table comes later. The web layering table (app, features, components/ui, lib) that D-001 section 3 promised is not in the copy sent, so nothing yet enforces "components/ui imports only lib". I keep it by hand.
- **Component tests** need `jsdom`, `@testing-library/react`, `@testing-library/dom` and `@testing-library/user-event` (all expected MIT; exact versions chosen from the registry, at least two weeks old, in the pull request, each with its `DEPENDENCIES.md` line). Each component spec opens with `// @vitest-environment jsdom`, so the root test configuration does not change. Specs stay `*.spec.ts` (S-12 says so) and build elements with `createElement`: a `.spec.tsx` would hit the 40-line rule and might not match the test runner's include pattern (I have not seen the Vitest configuration). No jest-dom (plain DOM properties are enough) and no axe now (accessibility scans arrive with the end-to-end directive).
- **Lint plugins** are needed before W-2, where forms with timers and effects start: `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y` and `@next/eslint-plugin-next`. Their ESLint peer ranges are unverified. The controller adds them; W-1 does not wait.

### Rules touched

S-01 (kebab-case files), S-03 (40, 300, 4; JSX counts), S-04 (named exports; default only in framework files), S-07 (comments say why), S-08 (lines for the font file and the four test packages), S-10 (size), S-12 (specs beside files, "does X when Y"), S-13 (public screens only; no reserved folder names), C-12 (storage key, attribute name and durations are named constants), P-13 (no console), WCAG 2.2 AA, and the Frontend document's design and responsive sections.

### Accessibility items touched (INTEGRATION section 6)

Of the seven items, W-1 touches four. Keyboard use: the switch and language buttons are real buttons. 44-pixel targets: `--target-min`. Contrast of the controls: `contrast.md` verified the token values numerically, and I re-check rendered pairs in a browser in W-2 when text sits on the card. Reduced motion: it comes from the tokens and I do not override it. Focus ring on the header controls is `--color-focus` on the cream ground, 3 px with a 3 px offset, as in the prototype. Not touched until W-2: labels above fields, errors with icon and role, and focus moving on screen change.

## In plain words

- **What you will see after W-1.** The public pages `/en` and `/fr` get the cream ground (or the navy one if the device is in dark mode), the Outfit font, and a header with a language switch (EN, FR) and a Dark switch. Click Dark, reload: it stays dark with no white flash. There is no screen yet; the pages still show today's placeholder content. The signed-in placeholder page is unchanged.
- **What could go wrong.** If the browser blocks storage, the choice is not remembered (the device's own theme still works). If the font file failed to load, the page shows a system font: slightly different, not broken. If the design team regenerates the tokens and nobody refreshes the copy, tests go red, loudly and on purpose. A dark-mode visitor could see a one-frame flash if the inline script were ever removed or blocked by a future security policy.
- **What is hard to undo.** The styling approach (moving from plain CSS to Tailwind after thirty components is weeks of work) and the typed-pairs copy structure. Everything else is cheap: the font file, the storage key name (changing it forgets everyone's theme choice once).
- **Cost.** No fees and no new running service. Three or four small pull requests, plus the joint one that you already ruled on.

## Choices

Numbers are for your answer. "Recommend" is what I propose.

| # | Question | Recommend | Alternatives |
|---|---|---|---|
| 1 | Styling approach | Plain CSS: `tokens.css` plus one CSS Module per component, no package | Tailwind 4 mapped to the tokens (a second system to keep in step with `tokens.py`); CSS-in-JS (runtime cost, friction with server rendering) |
| 2 | How `tokens.css` enters `apps/web` | Committed copy in `src/styles/` plus a test that fails if it differs from `design/tokens/tokens.css` | Import straight from `design/` (one copy, but it needs a Vercel setting for files outside the app folder, unproven); make the tokens a workspace package (the controller's area) |
| 3 | Where base styles apply | Public pages only; the signed-in placeholder stays untouched | Style both, so the two areas look alike |
| 4 | Theme memory | Inline head script plus `localStorage`; two-state switch; public pages stay static | A cookie (pages become dynamic and slower); a three-state switch with "system" (needs design); no memory (fails "remember the person's choice") |
| 5 | Font loading | `next/font/local` with one committed woff2 | `next/font/google` (needs the network on every build) |
| 6 | Copy structure | Keep the typed `{ en, fr }` pairs | Two JSON files with a key-parity test |
| 7 | Placeholders and counts | A tested fill helper and a plural form using `Intl.PluralRules` | Separate strings per count (more texts to keep in step); avoid counts in messages |
| 8 | Exclusion of `design/**` | None now; revisit if a formatter arrives or `tokens.py` moves to Node inside `design/` | Exclude it now as a precaution |
| 9 | Component tests | jsdom, Testing Library and user-event; `*.spec.ts` with `createElement`; no change to the root configuration | `*.spec.tsx` for readability, which needs two controller changes (ESLint override, Vitest include) |
| 10 | Lint plugins timing | The controller adds them before W-2 starts | After all W items (not advised: timers and forms are where hooks mistakes happen) |
| 11 | Locale from the contract | A small pull request right after the joint C-005 pull request merges | Leave it until W-3, when the signed-in person's language arrives with `GET /me` |
| 12 | Scope of your approval | Approving this entry also approves the W-1 pull requests listed below | A separate W-1 proposal first (one more round trip) |

## Plan

Each pull request is at most 400 changed lines, lockfile excluded (S-10). Estimates are mine and unmeasured. Branches are named `feat/web-...`, commits `feat(web): ...`, and each body reads "D-005 instruction 2, W-1x. Rollback: revert this commit." A and B, C and D can proceed in either order; B waits for A.

| Step | Pull request | Adds | Lines | Waits for |
|---|---|---|---|---|
| A | Joint C-005 | My mapping of the four new error codes to English and French messages (no screens; new failure kinds branch on `code`, never on `message`) | at most 150 (shared 400 with the contract's ~250; split into C-005a and C-005b if over) | Your signal |
| B | W-1d: Locale from the contract | `copy/locales.ts` takes `LOCALES` and `Locale` from `@ajc/contracts`; specs adjusted | ~60 | A merged |
| C | W-1a: tokens, font, base styles | `styles/tokens.css` (193 lines, counted although generated), `styles/base.css` ~40, the drift spec ~30, font wiring in the public layout ~25, `DEPENDENCIES.md` ~8, the font file (binary, 0) | ~300 | Your approval; you fetch the font file |
| D | W-1b: theme | `features/theme/`: constants, pure storage logic and spec, head script, switch with CSS Module, `copy/theme.ts`, component spec; four test packages and their `DEPENDENCIES.md` lines | ~350 | C merged |
| E | W-1c: language control | The existing `LanguageSwitch` restyled (still a form posting to `/language`, so it works without JavaScript): two-button group, `aria-pressed` on the current language, `lang` on each button, CSS Module, spec | ~130 | C merged |

**Evidence I will ask for.** For every pull request: `pnpm verify` output (baseline 39 files, 472 tests, plus the new ones) and the route table. For C: `curl` on the built server showing that `/en` HTML has the font class on `<html>`, no `data-theme`, and the tokens stylesheet, and that `/worlds/abc` HTML has no tokens stylesheet. For D: the same `curl` shows the inline script before the stylesheet link. After D, five browser checks by you, once:
1. Device in dark mode, no stored choice: the page is dark on first paint.
2. Click the switch, reload (try with DevTools CPU throttling at 6x): the choice is kept with no flash.
3. The browser console shows no hydration warning.
4. Tab through the header: a focus ring shows on both controls.
5. With the operating system's "reduce motion" on: nothing animates.

## What the prototype and P-2 leave open (for the W-2 and W-3 proposals)

1. **Claim screen.** The design has none and P-2 does not include it (C-006 later). As you ruled, it is left out of every W item until C-006 exists. The email offers "claim", so a real person can reach the need before the screen exists.
2. **"Code expired" state.** The backend answers one `CODE_INVALID` for wrong, expired, used, unknown and dead-after-five-tries (P-1 choice 14). The prototype's `#confirm-expired` (a 410 in its fake server) cannot be reached. G2-F says every state in INTEGRATION section 3 has a route and a test, so either that state leaves the gate list or it gets another use. The single message must also leave a way out, because a code killed by five wrong tries cannot be retried: the message and Resend must be visible together. For you and the design team.
3. **First resend wait.** The prototype starts a 60-second countdown when the code screen opens. That 60 is not in the contract; the server reveals a wait only inside a 429. The UI must not invent a server rule. Options: the backend exports the wait as a contract constant (my recommendation), or Resend is enabled from the start and the countdown starts only after a 429.
4. **Email between sign-up and the code screen.** The prototype keeps it in memory; separate pages lose it on reload. W-3 will propose session storage (email only, never the password, cleared when verified) against asking for the email again.
5. **Show and Hide password.** The prototype changes the label and sets `aria-pressed` together, which a screen reader announces twice ("Hide, pressed"). W-2 will use one signal. A polish item for the design team.
6. **Countdown timers.** The prototype subtracts one per tick, and background tabs slow timers. W-2 will count down from a deadline time so the number stays right. This is display only, not a server rule.
7. **Public home.** `/en` today is a placeholder, and the design treats sign-up as home ("Go home" goes to sign-up). W-2 will propose: `/en` shows sign-up, or redirects to its path. The old name "AJC Settlements" in my copy is replaced by "Assets" then.
8. **Sign-in password.** The contract answers 400 only for a missing or over-long password, so the UI checks only "not empty" on sign-in and never the minimum. Lengths are counted in Unicode code points with the contract's constants; I will not use the HTML `maxlength` attribute, which counts UTF-16 units.
9. **Language on sign-up.** The request needs `locale`. I send the language of the page the person is on (`/en` or `/fr`), so no extra field.
10. **A POST without an idempotency key.** From my handoff notes, my client rejects only a key on a GET and a key outside the contract bounds, so a POST with no key should work (sign-in, sign-out and refresh send none). I have not seen the file again, so this is a claim and not evidence. I will prove it with a test named "does send a POST without an Idempotency-Key header when none is given" (or name the existing test that already does) in the first of A or W-3, whichever comes first.

## Needs from the other agent

- **Backend (you carry):** item 3, a contract constant for the resend wait (additive, so a change for C-006 or later), and confirmation that `Retry-After` is never below 1 whole second.
- **Controller (you carry):** (a) the lint plugins before W-2; (b) the status of the web layering rules in dependency-cruiser promised in D-001 section 3; (c) if a Content-Security-Policy is planned for the web host, tell me before W-1b so the theme script is built for it; (d) no exclusion for `design/**` is needed.
- **Design team (you carry):** items 1, 2 and 5, plus the polish items already logged in D-005 (Resend link styling, Verify disabled until the boxes are filled).
- **You:** fetch the font file when W-1a is ready (one command from me), run the five browser checks after W-1b, and re-run the `git log` below.

## Not verified

- `git-log.txt` arrived empty (0 bytes), so I do not know what changed in `apps/web` and `packages/contracts` between abaeb72 and 09245b0. Please re-run `git log --oneline abaeb72..09245b0 -- apps/web packages/contracts` and paste the output. Everything above about `apps/web` comes from my handoff, not from the current files; I ask for the current content of each file before touching it.
- The Vitest configuration (include pattern, environment): not seen.
- Whether `*.module.css` class lookups type-check under `noUncheckedIndexedAccess` with `next typegen`, and whether dependency-cruiser copes with CSS imports: W-1a's `pnpm verify` will show both.
- Whether the public CSS stays out of the signed-in pages: the built HTML in W-1a will show it.
- No flash and no hydration warning: only a real browser shows them. A unit test can only show that the script sets the attribute. No output yet.
- That the Latin subset of Outfit holds every glyph French needs (accents, œ, ’), and the font's licence text: checked on the file in W-1a.
- I read `public-flow.html` as text and have not seen it rendered. The contrast figures are the design's computed values, and a browser re-check is due in W-2.
- The versions of the four test packages: chosen in the pull request.

## Risks noticed

- **Two copies of `tokens.css`.** They are kept equal by a test, so a hand edit or a changed design file turns it red. That is the intent, and the cost is one `cp` each time.
- **An inline script.** It is tiny and constant, but it needs a hash if a security policy arrives.
- **Missing lint plugins.** Until the controller adds them, mistakes in effects (timers) and accessibility attributes are caught only by tests and review.
- **My French wording** is unreviewed (for example "Sombre" for the Dark switch); it is marked for your review in the pull request.

## Owner's answer (written by you)

Answer recorded 2026-12-01, copied from the owner's message.

Owner's answer to Proposal F-P1.
Approved as recommended: 1, 2, 3, 4, 5, 6 (typed pairs), 7, 8, 11.
5: confirm the licence from the font file's own text, and record the version, URL and SHA-256 in DEPENDENCIES.md.
9: approved. Exact versions at least two weeks old, pnpm audit stays green, each with its DEPENDENCIES.md line.
10: the controller adds the layering rules in dependency-cruiser and the lint plugins before W-2.
12: approved: W-1a, W-1b, W-1c and W-1d, one pull request at a time, each shown to me with its code before I commit and again before I merge. If W-1b would pass 400 changed lines it splits.
Order: W-1a first. The joint C-005 pull request starts when I signal. W-1d waits for it.

Answers to your open items:
1. Claim screen: left out until C-006.
2. Code expired: it leaves the G2-F list. CODE_INVALID has one message, and Resend is always visible with it.
3. Resend wait: I am asking the backend to add the wait as a contract constant and to confirm Retry-After is never below 1. Do not invent a number until I tell you.
4, 6, 7, 8, 9: as you proposed. W-2 and W-3 will settle 4 and 7.
5: the design team gets a polish item.
No Content-Security-Policy is planned; I will tell you before one is.
git log: it returned nothing, so nothing in apps/web, packages/contracts, the lint and boundary configuration, scripts or DEPENDENCIES.md changed since abaeb72.

---

# Entry F-004
Date: 2026-11-20 · Phase: 1 · Answers directive D-004 · PRs: #39 (web, merged)
Status: ready to send

## 1. Done since the last entry

Instruction report for D-004:

| Instruction | Report |
|---|---|
| 1. `Secure` on the language cookie when the request is https | **Done.** |
| 2. Compare the live site with the behaviour proved locally | **Done.** Every line matched; no difference found. |

`Secure` on the language cookie (PR #39, commit 3bbac8b · evidence: `git log --oneline -3 -- apps/web/src/app/language` printed `3bbac8b feat(web): set Secure on the language cookie when the request is https (#39)` above `a5a8d5f feat(web): add the language switch and its route (#32)`):
- Size and checks of PR #39: 54 additions and 2 deletions in 2 files (56 changed lines, under the S-10 limit of 400), merged 2026-11-11T08:51:43Z · evidence: `gh pr view 39 --json number,additions,deletions,changedFiles,mergedAt` printed `"additions": 54`, `"changedFiles": 2`, `"deletions": 2` and `"mergedAt": "2026-11-11T08:51:43Z"`; `gh pr checks 39` printed seven successes: Vercel, Vercel Preview Comments, ci/boundaries, ci/db, ci/static, ci/unit and ci/web.
- Decided from the request alone, with no environment variable: the request URL's protocol first, then the first value of `x-forwarded-proto`. Plain http gets no `Secure`. Only `route.ts` and `route.spec.ts` changed.
- The three acceptance tests, plus four more · evidence: `route.spec.ts (17 tests)` passed in the pasted full run (10 existing, 7 new): "does set Secure when the request URL is https", "does not set Secure when the request is plain http", "does set Secure when an http URL arrives with x-forwarded-proto https", "does not set Secure when x-forwarded-proto says http", "does read the first value when x-forwarded-proto lists several", "does keep the other attributes when Secure is set", "does send no cookie, and so no Secure, when the form is rejected".
- Full gate on main after the merge (commit 0416933) · evidence: `pnpm verify` printed typecheck for contracts, api and web, `eslint .` with no output, "no dependency violations found (123 modules, 209 dependencies cruised)", "guards: ok", 37 test files with 444 tests passing, and builds of contracts, api and web, with the route table `┌ ○ /_not-found`, `├ /[locale]`, `│ ├ ● /en`, `│ └ ● /fr`, `├ ƒ /language`, `└ ƒ /worlds/[worldId]` and `ƒ Proxy (Middleware)`.
- The cookie on the live site, before and after · evidence: on 2026-11-11, `curl -sS -i -X POST -d 'locale=fr' -H 'referer: https://dev.ajc-gallery.com/en' https://dev.ajc-gallery.com/language` printed `303`, `location: https://dev.ajc-gallery.com/fr` and `set-cookie: ajc_language=fr; Path=/; Expires=Thu, 11 Nov 2027 08:38:52 GMT; Max-Age=31536000; SameSite=lax`, with no `Secure`. The same command on 2026-11-20 printed `303`, the same `location` and `set-cookie: ajc_language=fr; Path=/; Expires=Sat, 20 Nov 2027 16:05:55 GMT; Max-Age=31536000; Secure; SameSite=lax`.

Live site compared with the local proofs (D-004 instruction 2 · evidence: the owner's `curl` output against https://dev.ajc-gallery.com on 2026-11-20; "local" is the pasted output of F-003's checks):

| Check | Local proof | Live result |
|---|---|---|
| `/` with no headers | 307 to `/en` | `307 -> https://dev.ajc-gallery.com/en` |
| `/` with browser French | 307 to `/fr` | `307 -> https://dev.ajc-gallery.com/fr` |
| `/` with cookie French, browser English | 307 to `/fr` | `307 -> https://dev.ajc-gallery.com/fr` |
| `/` with cookie `de`, browser French | 307 to `/fr` | `307 -> https://dev.ajc-gallery.com/fr` |
| `/en` | `lang="en"`, heading, "Main navigation" | `<html lang="en">`, `<h1>AJC Settlements</h1>`, `aria-label="Main navigation"`, `aria-label="Language"` |
| `/fr` | `lang="fr"`, French paragraph, "Navigation principale" | `<html lang="fr">`, the French paragraph, `aria-label="Navigation principale"`, `aria-label="Langue"` |
| `/de` | 404 | `404` |
| `/worlds/abc`, browser French | `lang="fr"`, `Aperçu` | `<html lang="fr">`, `<h1>Aperçu</h1>` |
| `/worlds/abc`, cookie English, browser French | `lang="en"`, `Overview` | `<html lang="en">`, `<h1>Overview</h1>` |
| POST `/language` from `/worlds/abc` | 303 back to the page | `303`, `location: https://dev.ajc-gallery.com/worlds/abc` |
| POST with `locale=de` | 400 | `400` |
| GET `/language` | 405 | `405` |
| POST from `/en` with `locale=fr` | 303 to `/fr`, cookie without `Secure` over http | `303` to `https://dev.ajc-gallery.com/fr`, cookie now with `Secure` |
| `/api/v1/does-not-exist` through the rewrite | the API's 404 | `404`, `x-request-id: 8c206305-2743-478f-89a6-af07427927a2`, body `{"code":"NOT_FOUND","message":"Not found","details":null,"requestId":"8c206305-2743-478f-89a6-af07427927a2"}` |

- The four requests to `/` with different headers returned four consistent, different answers for the same URL, so no cross-visitor caching was seen on the redirect.
- The API 404 through the rewrite is the full envelope, and its `requestId` equals the `x-request-id` header. The same held on 2026-11-11 (`requestId` 31c2e5b1-c663-42af-8802-2c9439c5da9e) · evidence: the two `curl` outputs. This also evidences the G1-F rewrite check (D-004 section 6). The other G1-F conditions are the app being on `dev.ajc-gallery.com` (the pasted responses) and the `web` check being green and required (D-004 states it); the ruling that the gate closes is the controller's.
- Rulings from D-004 acknowledged, no change needed: the timeout deviation is accepted; the lint plugin stays deferred; the 404 page and the missing-`Referer` fallback wait for the design directive.

## 2. Not verified

- **The local `pnpm verify` of PR #39's branch before its commit** was not pasted; the full run on main afterwards (444 tests) covers the combined state.
- **Browser behaviour.** The owner reports that the language switch changes the language in a real browser. That is the owner's own observation; I have no output behind it, and I did not see the form submit, the cookie stored with `Secure`, or the `Referer` header a browser sends. Everything above was checked with `curl`.
- **Which commit the live site was built from.** The Vercel deployment id and its commit were not recorded. The `Secure` cookie shows the change is live; it does not show that the deployment matches the latest main.
- **A hung response body under a real fetch,** and **Next resolving the compiled contracts in the web bundle.** Unchanged from F-003: the second arrives with the first screen that uses the client.
- **Sandbox-only evidence (Node 22; a minimal project with the language constants, the route handler and its tests, not the repository):** three mutation checks on the `Secure` code (never set, forwarded header ignored, always set), each failing the intended tests; and a real production server showing a cookie without `Secure` over http, with `Secure` when `x-forwarded-proto: https`, without it when `x-forwarded-proto: http`, and no cookie on a rejected form.
- **`Secure` on plain http in a real browser** (local development): not tried.
- **Accessibility, Core Web Vitals, bundle size and any viewport check:** not measured; the pages are still unstyled (D-001A).
- **French wording** is mine and unreviewed.

## 3. Blocked or decision needed

- None. The lint plugin for Next stays deferred to the design directive; my recommendation (`@next/eslint-plugin-next` plus `eslint-plugin-react-hooks`, not `eslint-config-next`) is unchanged.

## 4. Proposed contract changes

- None new. The items in F-003 section 4 stand: a shared `Locale` constant and the person's language preference with identity, the `Permission` name union, the sign-in and refresh path constants, and the later change that makes `constraints` required.

## 5. Needs from the other agent

- Unchanged from F-003, except that the Vercel project is no longer outstanding: the auth contract (sign-in, sign-up and refresh endpoints and types, the path constants, the status of a failed refresh); constraint names for upload errors before the asset form; and the person's language preference with identity.
- Nothing is queued on the frontend. Sign-in and sign-up screens wait for the auth contract, and design waits for the owner's new design (D-001A).

## 6. Rule conflicts and waiver requests

- None.

## 7. Risks noticed

- **`x-forwarded-proto` is read from the request.** A client can send `x-forwarded-proto: https` over plain http and get a `Secure` cookie that its own browser refuses to store, so the effect is limited to that client's own language choice. Likelihood: low; impact: none beyond that client.
- **The redirect from `/` depends on `Vary: Cookie, Accept-Language`.** The live site sent `cache-control: public, max-age=0, must-revalidate` with that `Vary`, and the four-request test shows it is respected. If a cache in front of the site ever ignored `Vary`, one visitor's language redirect could be served to another. Not seen; the live check above is the evidence.
- **Unchanged from F-003:** the language switch returns to the page through the `Referer` header, so a browser that sends none lands on the public home in the new language; public pages exist only under `/en` and `/fr`; unknown URLs show Next's built-in 404 page; a refresh and its retry share one 30-second budget.
- The owner's `gh pr checks` on a backend PR (#47) showed seven checks, the five `ci/` jobs plus two from Vercel. The Vercel checks are new since the shell PRs. I do not know whether they are required.

## 8. Owner's notes (written by you)

- Vercel is live on dev.ajc-gallery.com: / returns 307 and the API 404 envelope comes through the rewrite. I ran the curl checks on 2026-11-11 and 2026-11-20.
- I tried the language switch in a real browser on dev.ajc-gallery.com and the language changed.
- Secure on the language cookie: I accept the controlling agent's ruling in D-004 (option A).
- Lint plugin for Next: stays deferred until the design directive.
- Backend work: finished on my side; its entries go to the controlling agent separately.
- Nothing else to add.

---

# Entry F-003
Date: 2026-11-09 · Phase: 1 · Answers directive D-003 · PRs: #27, #28, #32, #35 (web, all merged)
Status: ready to send

## 1. Done since the last entry

Instruction report for D-003:

| Instruction | Report |
|---|---|
| 1. Language routing, option C | **Done**, with the acceptance item "pnpm verify green on a fresh checkout" not verified (section 2). |
| 2. Default request timeout in the client | **Done**, with one deviation from the wording (below) and one behaviour not verified (section 2). |
| 3. Real fresh-clone check when GitHub is reachable | **Not done.** Pending (section 2). |

Language routing (PRs #27, #28, #32; 230, 296 and 125 changed lines · evidence: `git diff --cached --shortstat` printed 224 insertions and 6 deletions, then 214 and 82, then 124 and 1, all under the S-10 limit of 400):
- **Constants and choice logic in one place** (`copy/locales.ts`, `copy/language.ts`): the languages, the cookie name `ajc_language`, one year in seconds, and `publicPath`, the one function that adds the language prefix to a public path.
- **Choice order** is cookie, then browser language, then English, and an unknown cookie value is ignored · evidence: `language.spec.ts (52 tests)` includes "does use the cookie when the cookie names a language", "does prefer the cookie over the browser language when they differ", "does use the browser language when there is no cookie", "does fall back to the browser language when the cookie value is %j" (for "de", "FR", "fr-FR", an empty string, " fr", "constructor" and "__proto__") and "does use English when there is no cookie and no usable browser language".
- **No hard-coded internal link, prefix added in one place** · evidence: `navigation.spec.ts (10 tests)` includes "does not find a hard-coded internal link when the app and feature files are scanned", "does start every public link with the language prefix when the language is %s", "does not put a language prefix on a signed-in link" and "does point every item at a page that exists in the app folder". Navigation links are built by `publicNavigation(locale)` and `worldNavigation(worldId)`.
- **The build route table shows the public home under both languages** · evidence: `pnpm verify` printed `┌ ○ /_not-found`, `├ /[locale]`, `│ ├ ● /en`, `│ └ ● /fr`, `├ ƒ /language`, `└ ƒ /worlds/[worldId]` and `ƒ Proxy (Middleware)`.
- **`<html lang>` is set per route group.** The root layout is gone; the public group sets the language from the URL, and the signed-in group sets it from the cookie, then the browser · evidence: `route-groups.spec.ts (5 tests)` includes "does not find a page or a layout at the root of the app folder" and "does give each route group its own layout so each sets its own html language", and the `curl` output below.
- **The redirect from `/`** is `proxy.ts`, Next 16's name for middleware, with a 307 and `Vary: Cookie, Accept-Language` · evidence: `proxy.spec.ts (6 tests)`, and these nine `curl` results on the production build of #28: `307 -> http://localhost:3000/en` with no headers; `/fr` with browser French; `/fr` with cookie French and browser English; `/fr` with cookie `de` and browser French; `/en` rendered `<html lang="en">`, `<h1>AJC Settlements</h1>` and `aria-label="Main navigation"`; `/fr` rendered `<html lang="fr">`, the French paragraph and `aria-label="Navigation principale"`; `/de` returned 404; `/worlds/abc` with browser French rendered `<html lang="fr">` and `<h1>Aperçu</h1>`; with cookie English and browser French it rendered `<html lang="en">` and `<h1>Overview</h1>`.
- **The language switch** is a plain form post (works without JavaScript) to `/language`, which sets the cookie and returns to the page the person was on · evidence: `route.spec.ts (10 tests)`, and these `curl` results on the production build of #32: the form markup `<form role="group" aria-label="Language" action="/language" method="post">` with English marked `aria-current="true"`; a POST of `locale=fr` from `/en` returned `303`, `location: http://localhost:3000/fr` and `set-cookie: ajc_language=fr; Path=/; Expires=Mon, 08 Nov 2027 18:35:09 GMT; Max-Age=31536000; SameSite=lax`; a POST from `/worlds/abc` returned `303` back to `/worlds/abc`; `locale=de` returned 400; `GET /language` returned 405; `/` with the cookie returned `307 -> http://localhost:3000/fr`; `/worlds/abc` with the cookie rendered `<html lang="fr">`, `<h1>Aperçu</h1>` and `aria-label="Langue"`.
- **Cookie attributes** match D-003: `Path=/`, `SameSite=lax`, `Max-Age=31536000`, no `HttpOnly`. I did not add `Secure`, because D-003 lists none (section 3).
- **Open redirect closed** · evidence: `language.spec.ts` "does go to the public home when the return path is %j" (for `//evil.example`, `/\evil.example`, `https://evil.example`, an empty string and null), "does return null when the referer is %j", and `route.spec.ts` "does not follow a protocol-relative path in the referer" and "does go to the public home when the referer is on another host".
- **Checks and gates** · evidence: `gh pr checks` printed five successes (boundaries, db, static, unit, web) for #27, #28 and #32; `pnpm verify` ran to the end for each PR (327, 339 and 368 tests, `eslint .` with no output, "no dependency violations found", "guards: ok", builds of contracts, api and web).

Request timeout (PR #35, 209 changed lines · evidence: `git diff --cached --shortstat` printed 195 insertions and 14 deletions):
- **30 seconds as one named constant**, `REQUEST_TIMEOUT_MS`, covering a call including its refresh and retry. The caller's own signal and the timer are joined, so either aborts. A timeout becomes a `network` failure; the caller's abort is rethrown unchanged · evidence: `api-timeout.spec.ts (12 tests)`: "does give a network failure when the API does not answer within the limit", "does not give up before the limit is reached", "does time out each request on its own when two run at once", "does rethrow the caller's abort unchanged when the caller aborts first", "does rethrow the caller's abort unchanged when the signal was already aborted", "does not turn the caller's abort into a network failure when the limit passes afterwards".
- **No timer left running** after a success, an API error, a request that did not reach the API, a caller abort, or a timeout · evidence: the five "does leave no timer running after …" tests, using `vi.getTimerCount()`.
- **Nothing else about the client changed** · evidence: `api.spec.ts (25 tests)` passed unchanged in the same `pnpm verify` run (389 tests in total).
- **Deviation from the wording:** D-003 names `AbortSignal.timeout`. I used a timer I can clear (`setTimeout` and `clearTimeout`) with an `AbortController`, because `AbortSignal.timeout` creates a timer that cannot be cleared or observed, so "no timer left running" could not be tested. The limit, the constant and the behaviour are as ruled.

Rulings acknowledged, no change needed: the 5xx reading (option A) is what the client already does; the URL decision is implemented as option C; the contracts-in-the-bundle proof waits for the first screen that uses the client; the French wording stays provisional.

## 2. Not verified

- **`pnpm verify` and `pnpm test` on a real fresh clone (D-003 instruction 3, and the acceptance of instruction 1).** The owner's clone failed on 2026-11-04 ("Could not resolve host: github.com"), and no retry result has been pasted. The substitute from F-002 (all build outputs removed, then `pnpm test` with 272 tests) is not a clone.
- **The check results of PR #35.** The owner merged it right after opening it, before CI had started, and did not paste the result. The merge succeeded under required checks, so I treat it as green, but I have not seen the output.
- **The rewrite and the language routing through `dev.ajc-gallery.com`.** I have not been told the Vercel project exists. Nothing here was run on Vercel, including `proxy.ts` and the `/language` route handler.
- **Next resolving the compiled contracts in the web bundle.** Still no page imports `@ajc/contracts` at runtime. This proof arrives with the first screen that uses the client.
- **Browser behaviour.** The language switch, the redirect and the markup were checked with `curl` only, not in a browser: no check of the form submit, the cookie in the browser, or the `Referer` header the browser sends.
- **A hung response body under a real fetch.** The tests use a fake fetch. In a browser, aborting the signal also aborts a body that is still streaming; I have not seen that happen.
- **Sandbox-only evidence (Node 22; not run on the owner's machine):** three mutation checks on the timeout code (timer never cleared, caller's abort not forwarded, timeout not turned into a network failure), each failing the intended tests.
- **The dev API's real error envelope.** The backend merged the JSON 404 (PR #26). Whether the dev host runs it, I have not seen.
- **Accessibility, Core Web Vitals, bundle size and any viewport check:** not measured. The pages are still unstyled (D-001A).
- **French wording** is mine and unreviewed.

## 3. Blocked or decision needed

- **`Secure` on the language cookie** · options: (A) set `Secure` when the request is https (decided from the request, so it needs no environment variable), and leave it off on plain http such as local development; (B) leave it as D-003 lists it, with no `Secure`. · my recommendation: A, because every deployed environment is https and the attribute costs nothing there. D-003 lists the attributes exactly, so I did not change them without a ruling.
- **Lint plugin for Next** (deferred by D-002 and D-003; recommendation unchanged): `@next/eslint-plugin-next` plus `eslint-plugin-react-hooks`, not `eslint-config-next`, whose bundled plugins declare ESLint peers up to 9 only.

## 4. Proposed contract changes

- When identity arrives, as D-003 section 3 already says: a shared `Locale` constant (`"en" | "fr"`) and the person's language preference. Additive. The web's own constants (`LOCALES`, `isLocale`) move to it then, and the signed-in language is read from the person, with the cookie as a fallback.
- Carried forward from F-002, all additive: the `Permission` name union; the sign-in and refresh path constants that the client's `noRefreshPaths` will read; the later change that makes `constraints` required.

## 5. Needs from the other agent

- **From the deployment owner and the controlling agent:** the Vercel project, its two variables and the `dev.ajc-gallery.com` steps. D-002 and D-003 say the steps follow the shell merge, which happened on 2026-10-29, and gate G1-F cannot close without them. This also decides whether I can verify `proxy.ts` and `/language` on a real host.
- **From the backend:** confirmation that the real error envelope (including `requestId`) is deployed to dev for unknown routes; the auth contract (sign-in, sign-up and refresh endpoints and types, the path constants, the status of a failed refresh); constraint names for upload errors, before the asset form; and the person's language preference with identity.

## 6. Rule conflicts and waiver requests

- None.

## 7. Risks noticed

- **The language switch returns to the page through the `Referer` header.** A browser that sends no `Referer` (a privacy setting or a `no-referrer` policy) lands on the public home in the new language, even for a signed-in person, which would be surprising on a signed-in screen. Likelihood: low; the fix is a hidden field filled by a small client component, which needs JavaScript. I kept the no-JavaScript form.
- **Public pages exist only under `/en` and `/fr`.** Any unprefixed public path, such as a future `/sign-in`, returns 404, and only `/` is redirected. New public pages must be created under `(public)/[locale]`; a test fails if a public page sits elsewhere.
- **Unknown URLs show Next's built-in 404 page.** With no root layout, there is no place for a translated not-found page. It is unstyled and in English. This should be revisited with the design; I have not verified Next's global-not-found option.
- **The cookie is set only by the switch.** A person who only follows `/fr` links never gets one, and their signed-in screens then follow the browser's language. That is as D-003 rules.
- **`/` is now a redirect,** so a first visit costs one extra request.
- **A refresh and its retry share one 30-second budget.** A slow refresh followed by a slow request can time out on the second step; the person sees a network failure and may retry.
- **My own errors this period:** my first command list for PR 2 did not chain its steps, so a branch and three file moves were created even though the PR 1 check had failed (corrected: dependent steps are chained, and the scripts verify their own result); an earlier sandbox slip applied an edit twice before I noticed, which cost nothing on your side. Likelihood of similar slips is lower now that scripts verify themselves.
- **The owner's network is unreliable** (registry timeouts, a failed clone). It slows every fresh-clone check.

## 8. Owner's notes (written by you)

- Secure on the language cookie: decided by the controlling agent in the next directive.
- Lint plugin for Next: stays deferred until the design directive.
- The results for the not-verified items (PR #35 checks, dev API envelope, GitHub reachability, Vercel) go to the controlling agent separately.

---

# Entry F-002
Date: 2026-11-04 · Phase: 1 · Answers directive D-002 · PRs: #18, #19, #20, #21, #22 (web, all merged). Reviewed, not authored: #16 (C-004).
Status: ready to send

## 1. Done since the last entry

Instruction report for D-002 (and the D-001 instruction 4 it unblocked):

| Instruction | Report |
|---|---|
| D-002 1. App shell, structure only (D-001 instruction 3 as reduced by D-001A) | **Done**, with one defect of mine found and fixed (below). |
| D-002 2. Typed API client (D-001 instruction 4) | **Done, with one acceptance item partly verified**: `pnpm test` passes with all build outputs removed; a real fresh clone is pending (section 2). |
| D-002 3. Re-run the web build against the merged C-003 | **Done**, with the caveat in section 2. |
| D-001 instruction 2 (design) | **Not done, on hold** under D-001A. Nothing built. |

App shell (PR #18, 299 additions, 12 deletions, 17 files · evidence: `gh pr view 18`):
- Route groups `(public)` and `(app)/worlds/[worldId]`, one navigation configuration (`features/navigation/navigation.ts`) feeding the unstyled navigation list in both layouts, and a placeholder page at `/worlds/[worldId]` that says the area is not built · evidence: build output route table `○ /`, `○ /_not-found`, `ƒ /worlds/[worldId]`.
- The navigation configuration is the single source of items · evidence: `navigation.spec.ts` (7 tests) includes "does point every item at a page that exists in the app folder" and "does not find a hard-coded internal link when the app and feature files are scanned".
- Bilingual copy: every text is `{ en, fr }` (`Localised`); a missing language does not compile · evidence: `locales.spec.ts` holds two `@ts-expect-error` lines that make `tsc` fail if a missing or extra language ever compiles, and `pnpm typecheck` passed in every pasted `pnpm verify`; `copy.spec.ts` (10 tests) fails on an empty text and on a copy file missing from its list.
- `lang` comes from one placeholder constant, `DEFAULT_LOCALE = "en"`, in `copy/locales.ts`; nothing decides how the language appears in the URL (section 3).
- No fixtures were created: the shell shows nothing that has a contract type, and D-001 forbids inventing one.
- Checks on PR #18 · evidence: `gh pr checks 18` printed five successes: boundaries, db, static, unit, web. A fresh clone of the branch ran `pnpm verify` green (typecheck, eslint, boundaries, guards, 155 tests, build).
- Rendered markup on main after the merge · evidence: `curl -sS http://localhost:3000/` printed `<html lang="en">`, a header with `<nav aria-label="Main navigation">` and one Home link, and a `<main>` with the heading and intro text.

Defect I introduced, found and fixed (PR #19, 21 insertions · evidence: the pasted markup and `pnpm verify` below):
- The same `curl` for `/worlds/00000000-0000-0000-0000-000000000000` printed two headers (Home, then Overview) and a `<main>` inside a `<main>`: the world page was inside the public layout. The `worlds` folder had been placed under `(public)` instead of `(app)`. My route test stripped group names, so nothing caught it.
- Fix: the folder moved to `(app)/worlds` and `route-groups.spec.ts` (2 tests) now fails when a world page sits outside the `(app)` group · evidence: on the fix branch `pnpm verify` passed with `route-groups.spec.ts (2 tests)`, and `curl` printed one header with only the Overview link and one `<main>`.

Web build against the merged C-003 (D-002 instruction 3) · evidence: on main at c9da5ea, `pnpm --filter @ajc/contracts build` ran `tsc -p tsconfig.build.json`, then `pnpm --filter @ajc/web build` compiled, finished TypeScript, and listed the same three routes, with the web `build` script unchanged.

Typed API client, in three parts (PR #20: 313 additions including the lockfile, 11 files; PR #21: 247 additions, 2 files; PR #22: 353 additions · evidence: `gh pr view 20`, `gh pr view 21`, and the owner's report for #22). All five web PRs are under the S-10 limit of 400, counting the lockfile.
- Files in `apps/web/src/lib/`: `api.ts` (one typed fetch wrapper), `api-error.ts`, `error-envelope.ts`, `idempotency.ts`, `query-keys.ts`, `query-client.ts`, and `fake-fetch.ts` (test support, imported by no app file). No component calls `fetch`, and no request or response type is declared by hand.
- A full local gate on main after the three merges · evidence: `pnpm verify` printed typecheck for contracts, api and web, `eslint .` with no output, "no dependency violations found (79 modules, 101 dependencies cruised)", "guards: ok", 22 test files with 272 tests passing, and builds of contracts, api and web.
- `pnpm test` with no build outputs, the substitute for the fresh-clone acceptance · evidence: on main at 3a44ca1, after `rm -rf packages/contracts/dist apps/api/dist apps/web/.next apps/web/next-env.d.ts` and an `ls` showing none of them, `pnpm test` printed 22 test files and 272 tests passing.
- Web tests added for the client: `idempotency.spec.ts` (15), `error-envelope.spec.ts` (30), `api.spec.ts` (25), `query-keys.spec.ts` (4), `query-client.spec.ts` (8). They import contract constants from `@ajc/contracts` and passed · evidence: the test lists in the `pnpm verify` output above.
- Error table, each row with a named test:
  - 400: field errors with their constraints.
  - 401: one refresh and one retry; a second 401 is final; a refused refresh does not retry; paths in `noRefreshPaths` never refresh; no refresh function means a 401 is final; two simultaneous 401s call the refresh once.
  - 403: the permission named.
  - 404: the same failure whatever the message.
  - 409: each of the six codes kept.
  - 429: `Retry-After` read as whole seconds, anything else is null.
  - 5xx: a failure with the same idempotency key on the retry.
  - network: a failure; an abort is rethrown unchanged.
- Idempotency lifecycle · evidence: tests "does return the same key when the same input is submitted again", "does return a new key when the input was edited", "does return a new key when the last submit succeeded".
- Fixture that fails to compile when a contract type changes: `api.spec.ts` types a response with `satisfies PageResponse<...>`, and `plainFailure` in `error-envelope.ts` has no default branch, so a new error code fails to compile until it is mapped.
- The 401 refresh is a function the client is given, not a call to an endpoint, because the auth contract does not exist yet. No sign-in or refresh code was written, as D-002 requires.
- Query keys are scoped by world (`["worlds", worldId, scope, ...]`) so one world's cache can never be served for another · evidence: `query-keys.spec.ts` "does give different keys when the world differs".
- TanStack Query is pinned to 5.104.2; 5.105.1 was published on 2026-11-01, so I chose a release 22 days old · evidence: the `DEPENDENCIES.md` row and `gh pr view 20`.

Review of record for C-004 (PR #16, `constraints.ts`, `errors.ts`, `index.ts`) · evidence: `gh pr diff 16` as pasted by the owner.
- Accepted as written. The constraint set is enough for sign-in, sign-up and creating a world, and fits the asset form (`isOneOf`, `isInt` with `min` and `max`, `arrayMaxSize`).
- `invalid` is an acceptable generic fallback; the UI shows a generic localised text for it, never the English `messages`. `messages` stays for logs; removal is decided later by expand, deploy, contract (S-11). `constraints` optional now and required later is acceptable.
- Conditions on the later change that makes `constraints` required: an end-to-end test that every field in a VALIDATION_FAILED response has at least one constraint, and a non-empty tuple type.
- Notes for the backend, none blocking: say whether a blank string is `required` or `minLength` (my recommendation: `required` covers absent, null and blank); name the constraints for upload errors before the asset form; log every `invalid` emitted; a phone-format name is additive and not needed yet.
- The web side will pick one constraint per field by fixed priority, map names with an exhaustive record plus a runtime fallback for unknown names, and add a test that no web file reads `.messages` outside logging.

Dev API health, closed · evidence: `curl -sS -i https://api-dev.ajc-gallery.com/health/live` returned `200` with `{"status":"ok","commit":"85abf40b3762a84684caf394135abf77fd0073f0"}`; `/api/v1/health/live` returned `404` with `{"code":"NOT_FOUND"}`. The Render settings page shows Health Check Path `/health/live`. Health is at the root, so the `/api` rewrite cannot reach it; the browser never calls health, and the web smoke test requests `/` (D-002).

Owner decision recorded (D-002 section 7): the product is bilingual, English and French.

## 2. Not verified

- **`pnpm test` on a real fresh clone (D-002 acceptance).** The owner's clone failed ("Could not resolve host: github.com"), and the commands after it ran in the existing repository, so that run proves nothing about a clean checkout. The substitute check in section 1 removes every build output and still passes, but `node_modules`, `.env.local` and other git-ignored files were present. A real clone is pending until GitHub is reachable.
- **The rewrite through `dev.ajc-gallery.com`.** The Vercel project does not exist yet. The proof so far ran through localhost (F-001).
- **Next resolving the compiled contracts in the web bundle.** No page imports `@ajc/contracts` at runtime, so the web build cannot show it. The client tests import it through the test alias, which is a different mechanism. This proof arrives with the first screen that uses the client.
- **Check results for PRs #19, #20, #21 and #22.** The owner reported them green; the output was not pasted. Only #18's checks were pasted. The local `pnpm verify` before each commit was not pasted either; the run on main after all merges covers the combined state.
- **Sandbox-only evidence (Node 22, contract files rebuilt from the C-002 and C-004 text; not run on the owner's machine):** a missing French text failing with TS2741; a made-up error code failing with TS2366 in `error-envelope.ts`; the route-group test failing in the wrong layout; three mutation checks on `api.ts` (unshared refresh, no credentials, refresh on a never-refresh path), each failing exactly one test.
- **The client against the real API.** The dev API still returns the Phase 0 body, `{"code":"NOT_FOUND"}` with no `requestId`, on 2026-11-04, so the envelope mapping has only been tested against fixtures. `Retry-After` on a 429 is likewise untested against the API.
- **Any browser behaviour:** the navigation was checked with `curl`, not in a browser; `crypto.randomUUID` needs a secure context (https or localhost); no keyboard or screen-reader check; no Core Web Vitals or bundle size; no narrow or wide viewport check, because there is no layout styling (D-001A).
- **French wording.** The French texts are mine and provisional, not reviewed by a French speaker. Decision 5 (Assets or Settlements, Tenant or Client) is still open.
- **TanStack Query behaviour in a component:** only the options are unit-tested; no provider is mounted.

## 3. Blocked or decision needed

- **How the language appears in the URL** · options: (A) a `/en` and `/fr` prefix on every route: links are shareable and indexable per language, but every path in the Frontend document gains a segment, `/` needs a redirect, and navigation links gain the prefix; (B) no prefix, with the language from a cookie, then the browser's language, and a switch: URLs stay as documented, but a public page has one URL in two languages (poor for search), and reading the cookie or header makes pages render on demand, so `/` loses static prerendering; (C) hybrid: public pages prefixed `/en` and `/fr`, signed-in screens unprefixed with the language from the person's saved preference (a cookie until that exists). · my recommendation: C, because the public pages are the ones that must be found in both languages, while signed-in screens are shared by link between owners who may prefer different languages. C needs a language preference on the person (a backend contract change) and moves `<html lang>` out of the single root layout into each route group. Navigation links already come from functions, so adding a public prefix is a one-place change. Until decided, `DEFAULT_LOCALE` stays a placeholder.
- **"5xx retried with the same key" (D-001 acceptance) against "offer retry" (Frontend document)** · options: (A) the wrapper makes one request per call, a retry is offered to the person and reuses the same idempotency key, and reads are retried at most twice by the query client; (B) the wrapper also retries writes by itself, with the same key. · my recommendation: A, because it matches the Frontend document and a hidden repeated write is harder to explain to the person. I implemented A; please confirm or rule.
- **Lint plugin for Next (deferred by D-002; recommendation unchanged)** · options: (A) `@next/eslint-plugin-next` plus `eslint-plugin-react-hooks`, with `no-html-link-for-pages` pointed at `app`; (B) `eslint-config-next`. · my recommendation: A, because the bundled plugins of B declare ESLint peers up to 9 only.

## 4. Proposed contract changes

- C-004 accepted as written (additive).
- Carried forward, all additive: a `Permission` name union once the permission list exists; the sign-in and refresh path constants from D-002 (the `noRefreshPaths` list will read them); a default page size per list if one ever differs from `DEFAULT_PAGE_SIZE`; the later change that makes `constraints` required (conditions in section 1).

## 5. Needs from the other agent

- The real error envelope for unknown routes: the dev API's 404 still has no `message`, `details` or `requestId` (D-002 says this is expected until the backend's instruction 2). Observed again on 2026-11-04 at commit 85abf40.
- The auth contract: sign-in, sign-up and refresh endpoints with request and response types, the path constants, and the status of a failed refresh. The client's refresh function and `noRefreshPaths` wait for it.
- Confirmation, with an end-to-end test, that every 429 sends `Retry-After` in whole seconds.
- Constraint names for upload errors (count, size, type), before the asset form.
- From the deployment owner: the Vercel project, its two variables and the dev domain steps, which D-002 section 6 says follow the merge of the shell. The shell is merged, so these are now due; gate G1-F cannot close without them.

## 6. Rule conflicts and waiver requests

- None.

## 7. Risks noticed

- My own errors this period: I placed the world folder under the wrong group in the shell instructions' result and my route test could not see it (fixed in #19 with a guard); my first part 1 script printed "created 7 files" without checking that the folder existed, after `git rm` had emptied it, so nothing was written (the later script verifies each file); my first command list in F-001 started from the wrong branch. Likelihood of similar slips is lower now that scripts verify their own result.
- The client has no request timeout, so a hung request waits for the browser's default. Adding `AbortSignal.timeout` belongs with the first screens. Likelihood: certain on a sleeping host.
- The idempotency fingerprint does not support files or blobs. The asset form with images (up to three, 5 MB) needs a different fingerprint, such as name, size and last-modified time. It is a known limit, noted in the code.
- Successful responses are trusted to match the contract type and are not validated at runtime. If the API drifts from the contract, the failure shows up in the screen, not at the boundary.
- `fake-fetch.ts` is test support but lives in `lib/` next to production files. Nothing imports it; it can move to a test folder when one exists.
- The dev API sleeps when idle, so the first request can take about a minute, though the two calls on 2026-11-04 answered in about a second. Any smoke test on the web host needs a long first timeout.
- The owner's network is unreliable: installs showed many registry timeouts and the last clone failed on DNS. This slows every fresh-clone check.
- `<html lang="en">` is a placeholder until the URL decision.

## 8. Owner's notes (written by you)

- 5xx retry: I accept option A (one request per call; a retry is offered and reuses the same key; the query client retries reads at most twice).
- Language in the URL: decided by the controlling agent in the next directive.
- Lint plugin for Next: stays deferred until the design directive.
- Update since this entry was drafted: the Render Health Check Path is now /api/v1/health/live and the dev API serves /api/v1/health/live (backend 2b-1 and 2b-2, live on dev).
- Fresh-clone check: the substitute check passed; the real clone waits for GitHub to be reachable.

---

# Entry F-001
Date: 2026-10-27 · Phase: 1 · Answers directives D-001 and D-001A · PRs: #6 (merged, web app). Reviewed, not authored: #7 (C-001) and the C-002 branch.
Status: ready to send

## 1. Done since the last entry

Instruction report for D-001 as amended by D-001A:

| Instruction | Report |
|---|---|
| 1. Next.js app, config, /api rewrite | **Done.** Acceptance (a), (b) and (c) evidenced below; PR #6 merged. |
| 2. Design tokens and components | **Not done, on hold** under D-001A. Nothing built; legacy files not requested. |
| 3. App shell (structure only) | **Not done, not started.** Next in order. |
| 4. Typed API client | **Not done, not started.** Waits for the merged C-001; the review is below. |

Instruction 1:
- The placeholder is removed and `apps/web` is a fresh Next.js 16.4.3 App Router app on React 19.3.1, strict TypeScript, with `app/`, `features/`, `components/ui/`, `lib/`, `copy/`, `config/`, and one page at `/` inside the `(public)` layout using browser-default markup and text from `copy/` · evidence: PR #6 file list (19 files changed); `pnpm --filter @ajc/web build` output showing route `/` and `/_not-found`.
- (a) Typecheck passes on a tree with `.next` and `next-env.d.ts` removed · evidence: `rm -rf apps/web/.next apps/web/next-env.d.ts && pnpm --filter @ajc/web typecheck` printed "Types generated successfully" with no tsc errors. Build passes with `NODE_ENV=production` · evidence: `NODE_ENV=production pnpm --filter @ajc/web build` printed "Compiled successfully" and finished TypeScript.
- (a) The build leaves tracked files untouched · evidence: on main, `pnpm --filter @ajc/web build` followed by `git status --short` printed nothing.
- (b) Config tests · evidence: `pnpm test` shows `apps/web/src/config/env.spec.ts (19 tests)` passing, including "accepts the values in .env.example when they are parsed as a dotenv file" and the missing, blank, malformed and wrong-environment cases.
- Validation happens at build · evidence: with `.env.local` moved aside, `pnpm --filter @ajc/web build` failed with `ConfigError` listing both `API_ORIGIN is required` and `APP_ENV must be one of: dev, production`.
- Validation happens at start · evidence: with `.env.local` moved aside, `pnpm --filter @ajc/web start; echo "exit=$?"` printed the same `ConfigError` and `exit=1`. The server prints "Ready" before it fails to load `next.config.ts`, but the process exits non-zero.
- (c) The rewrite reaches the API · evidence: with `API_ORIGIN=https://api-dev.ajc-gallery.com` from `.env.local`, `pnpm --filter @ajc/web start` in one terminal and `curl -i --max-time 150 http://localhost:3000/api/v1/does-not-exist` in another returned `HTTP/1.1 404 Not Found`, `content-type: application/json`, headers `rndr-id` and `x-render-origin-server: Render`, and the body `{"code":"NOT_FOUND"}`.
- Whole local gate green · evidence: `pnpm verify` run to the end (typecheck, eslint, boundaries, guards, 19 tests, build of contracts, web and api); `pnpm lint` passes with default exports in `page.tsx`, `layout.tsx` and `next.config.ts` under the lint override from PR #4.
- CI green on PR #6 · evidence: `gh pr checks` shows boundaries, static, unit and web all successful.
- Dependencies (next 16.4.3, react and react-dom 19.3.1, @types/react and @types/react-dom 19.3.0) are recorded in `docs/DEPENDENCIES.md` with a line each, and the CSS approach is recorded as "none yet" because D-001A holds design · evidence: file diff in PR #6.
- PR size: 799 added lines, of which 562 are `pnpm-lock.yaml`; 237 count toward S-10 · evidence: the merge summary pasted after the pull.
- The `typecheck` script is `next typegen && tsc --noEmit`, not bare `tsc --noEmit`. This is allowed by the controller's clarification 3. `typegen` loads `next.config.ts`, which validates the config, so every job that typechecks needs `API_ORIGIN` and `APP_ENV` · evidence: PRs #4 and #5 merged with all four jobs green.
- No route bypasses the `/api` rewrite. The rewrite is `/api/:path*` to `${API_ORIGIN}/api/:path*` · evidence: `apps/web/next.config.ts` in PR #6.

Review of record for C-001 (PR #7, five files `errors.ts`, `pagination.ts`, `idempotency.ts`, `health.ts`, `index.ts`) · evidence: the files as pasted by the owner, read against the Frontend document's error table.
- Enough as written: the error envelope and narrowing on `code`; `PageResponse<T>`; the idempotency header name and minimum length; the `readonly` arrays; the `details: null` convention for the other codes.
- Missing for the client, each now covered by C-002: a code for 401 (`UNAUTHENTICATED`); a code for 500 (`INTERNAL_ERROR`); a statement that `CONFIRMATION_REQUIRED` covers a missing, expired or mismatched token; the HTTP status of each code; a field-path convention; the `Retry-After` header on 429; the maximum length and pattern of the idempotency key (C-03); `PageQuery` and the default page size; a note that `message` is for logs only.
- Health types are not used by the browser.

Review of record for C-002 · evidence: the five changed or new files as pasted.
- Accepted as written. `ERROR_HTTP_STATUS` with `satisfies Record<ErrorCode, number>` means a new code without a status fails to compile, which suits the client's mapping table. `IDEMPOTENCY_KEY_MAX_LENGTH` of 64 and the pattern accept a UUID (36 characters). `DEFAULT_PAGE_SIZE` of 15 matches the Frontend document's full-type list.

## 2. Not verified

- **The rewrite on the dev host.** The proof above ran through `localhost:3000`. The gate G1-F asks for the same 404 through `dev.ajc-gallery.com`; that waits for the owner to create the Vercel project and deploy. Nothing about Vercel's behaviour is claimed here.
- **Type narrowing on `ApiErrorBody`.** Checked only in my sandbox (Node 22, stub copies of the C-001 files). Not run on the owner's machine; the client tests in instruction 4 will cover it.
- **The `.js` import clash in the C-001 files** (Turbopack could not resolve `./errors.js`) was seen only in my sandbox. It is superseded by the controller's ruling that contracts gets a real build, but I have not seen that build, so I cannot say whether `transpilePackages` stays needed.
- **Accessibility, Core Web Vitals and bundle size of `/`:** not measured. The page is browser-default markup, and no budget gate exists yet.
- **First-request latency through the rewrite.** The dev API sleeps when idle; the delay of the proof above was not recorded.

## 3. Blocked or decision needed

- **Contracts runtime from `dist`, and what runs before it is built** · options: (A) the deployment owner makes CI (`unit`, `static`, `web`) and `pnpm verify:fast` build contracts before typecheck, test and the web build, so a fresh checkout works; (B) package `exports` conditions so tests and the dev server read the source; (C) client tests import only types. · my recommendation: A, because it needs no conditions in the packages and C cannot work (the client must import `ERROR_CODES` at runtime). I will re-test the web build the day the contracts build merges.
- **A 401 on sign-in must not trigger the refresh-and-retry rule** · options: (A) a distinct code such as `INVALID_CREDENTIALS`; (B) the client never refresh-retries requests to the sign-in and refresh endpoints, with those two paths as contract constants. · my recommendation: B, because sign-in must answer identically for known and unknown emails (P-05) and a distinct code works against that. This is for the auth contract and the next directive; I raise it now so it is not forgotten.
- **Lint plugin for Next (deferred by the controller to the design directive; recommendation recorded here)** · options: (A) `@next/eslint-plugin-next` plus `eslint-plugin-react-hooks`; (B) `eslint-config-next`. · my recommendation: A. Registry metadata shows `eslint-config-next` bundles `eslint-plugin-react`, `eslint-plugin-import` and `eslint-plugin-jsx-a11y`, whose declared ESLint peer ranges stop at 9, while `eslint-plugin-react-hooks` allows 10 and `@next/eslint-plugin-next` declares no peer. In my sandbox the Next plugin loaded and ran under ESLint 10.12.0 (not combined with the repository config). Its `no-html-link-for-pages` rule complains when there is no `pages/` directory, so it needs to be off or pointed at `app`.

## 4. Proposed contract changes

- C-002 accepted as written (additive; nothing removed or renamed).
- Carried forward, not proposed yet: a `Permission` name union once the permission list exists (today `MissingPermissionDetails.permission` is a plain string); an asset-list-specific page size if it ever differs from `DEFAULT_PAGE_SIZE`; the sign-in and refresh path constants named in section 3. All additive.

## 5. Needs from the other agent

- The unknown-route 404 returned by the dev API in the rewrite proof has the body `{"code":"NOT_FOUND"}` only: no `message`, `details` or `requestId`. The contract says every non-2xx body is the full envelope, and the error toast shows the `requestId`. Please confirm whether unknown routes are meant to carry the full envelope; until then the client will treat a body without `requestId` as an envelope-less error and show a generic message.
- The API sends `Retry-After` in whole seconds on every 429, covered by an end-to-end test, as the C-002 comment promises. The client reads it from the header.
- Whether `/health/live` and `/health/ready` are under `/api/v1` or at the root. The `/api` rewrite reaches only the first; the web app does not call health, but the web smoke test needs to know.
- Before the sign-in screens: the sign-in, sign-up and refresh endpoints, their request and response types, and the status of a failed refresh.

## 6. Rule conflicts and waiver requests

- None.

## 7. Risks noticed

- The rewrite destination is written into the build (`.next/routes-manifest.json`). Changing `API_ORIGIN` on the host needs a rebuild, not a restart. Likelihood: certain; impact: a wrong or missing variable on Vercel gives a build error, which is the intended behaviour.
- `pnpm install` took about 8 minutes on the owner's network with many registry timeouts. The lockfile was resolved, so CI and later installs should be faster. Likelihood of repeating locally: moderate.
- My own error: the first command list used `git checkout -b` without switching to main, so the branch inherited the C-001 commit. Corrected: all command lists now start with `git switch main && git pull`. A second slip of mine: my first tsconfig check compared against the placeholder and proved nothing; it was redone on main (section 1).
- The empty-folder files were committed as `.gitKeep`, while the repository convention is `.gitkeep`. Harmless, and they disappear when the folders get files.
- `<html lang="en">` is a placeholder; the owner decides the product language.
- The dev API sleeps when idle, so the first request through the rewrite can take about a minute. Any smoke test on the web host needs a long first timeout.

## 8. Owner's notes axce-
- Language: the app will have 2 laguages eng and french
- I accept the agent's recommendation for sign-in 401 handling (no refresh-retry on the sign-in and refresh endpoints).
- Lint plugin work waits for the design directive.
- 5xx retry: I accept option A (one request per call; a retry is offered and reuses the same key; the query client retries reads at most twice).
- Language in the URL: leave to the controlling agent.
- Lint plugin for Next: stays deferred until the design directive.
- Note: the Render Health Check Path has been changed to /api/v1/health/live since this entry was drafted, and the dev API now serves /api/v1/health/live (backend 2b-1, live on dev).
- Fresh-clone check: result pasted to the frontend chat separately..
-NOTHING TO ADD