# Integration guide (for developers)

Read `DECISIONS.md` first, then this file. Everything here is design source and working prototypes. Nothing is production code.

## 1. What to build from

1. `tokens/tokens.css`: every colour, size, shape, shadow and motion value.
2. `screens/public-flow.html`: the public screens, as one working prototype. Open it from inside this folder. It is the reference for layout, states and behaviour.
3. `copy/copy-master.md`: the words (English). Labels go in your one copy file, in English and French.
4. `landing/`: the landing page, for reference. The wording is in `copy/copy-master.md`, section 4.

## 2. Tokens

- Link or import `tokens.css`. Use the semantic names (`--color-action-fill`, `--space-5`, `--radius-field`); never a raw colour or size in a component. A value that is missing is added in `tokens/tokens.py`, so its contrast is checked.
- **Themes.** Light is the default; dark follows the system (`prefers-color-scheme`) unless `data-theme="light"` or `data-theme="dark"` is set on `<html>`. Do not hard-code the attribute. Remember the person's choice.
- **Font.** `--font-sans` reads `--font-outfit` first. Expose your framework's Outfit font under that variable name. The prototypes load Outfit from Google Fonts only for convenience; the app self-hosts it.
- **Reduced motion** is built in: durations become 0 and animations stop. Do not add motion that ignores it.
- **Focus.** Inputs use a coral ring (`--color-coral-on-navy-text`). Controls on navy surfaces use `--color-focus-on-navy`; controls on the cream ground use `--color-focus`. Never remove a ring without replacing it.
- **Targets.** Anything tapped is at least 44 pixels (`--target-min`).

## 3. Public screens: addresses and states

The prototype routes by hash. Your app will use real paths under `/en` and `/fr`; keep the same states.

| Address | Screen | Notes |
| --- | --- | --- |
| #signup | Sign up | Name, email, password. A fixed "Owner" tag sits inside the name field and is not interactive. |
| #confirm | Check your email | Six boxes for a code, Verify, Resend. Shows the address the code was sent to. |
| #confirm-wrong | The same, after a wrong code | Boxes cleared, error shown. |
| #confirm-expired | Code expired | Offers a new code. |
| #confirmed | Email confirmed | Leads to Sign in. |
| #signin | Sign in | |
| #signin-unconfirmed | Sign in, email not confirmed | Shown only after the correct password. Offers a new code. |
| #forgot | Forgot password | |
| #reset-sent | Link sent | Password reset still uses a link. |
| #reset | New password | Reached from the link in the email. |
| #reset-expired | Reset link expired | |
| #ready | You're in | A stand-in for the signed-in app. Its Sign out button returns to Sign in. |
| #terms, #privacy | Placeholder pages | One shape for both. |
| #notfound | Not found | Also what any unknown address shows. |
| #error | Error | Shows an 8-character reference. |

## 4. Behaviour to implement

- **Sign up.** Validate on submit; messages: "Enter your name.", "Enter a valid email.", "Use at least N characters." Each error has an icon and words (never colour alone), is tied to its field with `aria-describedby`, and focus moves to the first one. Attributes: `autocomplete="name"`, `"email"`, `"new-password"`. After a valid submit, go to the code screen.
- **Code screen.**
  - The first box has `autocomplete="one-time-code"` so phones fill the whole code. Typing moves to the next box; pasting spreads digits across the boxes; Backspace on an empty box moves back; the arrow keys move between boxes.
  - Verify with fewer digits than the code length shows "Enter the N-digit code."
  - Server answers: success goes to Email confirmed; wrong code clears the boxes and shows "That code isn't right. Try again."; expired goes to Code expired; too many tries shows "Too many tries. Try again in N seconds." under the button and disables Verify.
  - Resend is disabled for the wait the server gives, with the message outside the button.
- **Sign in.** One message for every failure: "That email or password isn't right." Same wording and timing for unknown accounts. After too many tries the button stays labelled "Sign in" and is disabled; the wait message is outside it and counts down the seconds the server sent. The "email not confirmed" state appears only after the correct password.
- **Forgot and reset.** The confirmation is identical whether or not the account exists. After saving a new password, go to Sign in with the note "Password changed. Sign in."
- **Not found and error.** Missing and not-yours look identical. The error screen shows the request reference so it can be quoted to support. Try again retries the same attempt.
- **Theme and language.** The theme control is a switch whose name is its visible text ("Dark"). The language control keeps the person on the same page.

## 5. What the prototype fakes (replace with the API)

| In `public-flow.html` | Stands for |
| --- | --- |
| `PASS_MIN = 8` | The backend's password rule (unknown) |
| `CODE_LENGTH = 6` | The backend's code length (unknown) |
| `RETRY_DEFAULT = 60` | The wait after too many tries or a resend; the real value comes from the server and 60 is only the default |
| `fakeServer()` | The sign-in API. Password "wrong" gives 401; "slow" gives 429; an email containing "unconfirmed" gives 403. |
| `fakeVerify()` | The code API. 123456 succeeds; 000000 is expired; 111111 is rate limited; anything else is wrong. |
| `pendingEmail` | The address kept in memory between sign-up and the code screen |

## 6. Accessibility that is already designed in

Real labels above every field; errors with icon, words and `role="alert"` or `role="status"`; focus moves to the heading (or the first code box) on every screen change; 44-pixel targets; keyboard use for every control; contrast checked for every pairing in `tokens/contrast.md` (WCAG 2.2 AA, no failures); reduced motion respected. Please keep all of it.

## 7. Landing page

Reference only; build it in `apps/web`. Its testimonials are placeholders marked `PLACEHOLDER`; they must be replaced by real ones before release. The footer and the Professional card are left as the owner wants them until the owner decides. The photograph is a placeholder; real photography is a launch blocker. Image sources are in `assets/SOURCES.md`.

## 8. Open backend questions

- Does sign-up need email only (the design assumes yes)? Is there any other verification?
- The password rule.
- The code: length, lifetime, attempts allowed, and the wait before resending.
- Does verifying the code sign the person in, or does Sign in follow (the design assumes Sign in follows)?
- Should password reset also move from a link to a code?
- What the rate-limit response gives: a wait in seconds, or only a status.

## 9. Not in this folder

The signed-in shell and every screen inside the app, the living style guide and component specs, French, real photographs, and the real Terms and Privacy text.
