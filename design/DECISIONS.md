# Design decisions log

Append-only, newest on top. Where an entry replaces an earlier one, it says so. Correct a decision by adding a new entry that points at the old one; never edit an old entry. A new design chat should read this file first.

## 2026-11-27

**The controlling agent's report of 2026-11-25 is applied** to the public screens, the landing page, the tokens and the copy master, with two decisions by the owner on top (below).

*Settled and applied*
- **Words.** Property is the record. **Tags** (French Étiquettes) link a person's properties by city, region, colour or anything; a property can carry several. Assets is the app name. "Groups" and "Collections" are dropped everywhere. This replaces the 2026-11-14 entry that chose "Groups".
- **Who signs up.** Owners only. "Owner" is a fixed tag beside the name, not a switch. This replaces the Owner / Tenant switch of 2026-11-15.
- **Sign-up.** Name, email, password, then confirm your email, then sign in. Email only, no phone. This replaces "email or phone" of 2026-11-15.
- **Pricing.** Starter shows 0 CFA with "Free during beta. No card needed." and four things; the disabled Professional card stays.
- **Property states** (words only): Not set up, Vacant, Occupied, Closed, with the texts in `copy/copy-master.md`, section 2.
- **Tokens.** A field border that meets 3:1 on all three navy surfaces and the field fill; field fill, shadows, button highlight and lip, and chip fill are now tokens; `--font-sans` reads `--font-outfit` first. Every pairing in `tokens/contrast.md` passes (114 checks).
- **Public screens.** S1 to S13 of the report. The screens use tokens only, and the prototype scaffolding is removed.
- **Landing v12.** L1 to L12 of the report; Tags replaces the documents card; the corrected action fill and field border; the stylesheet is its own file.
- **Light-mode button.** The coral button is flat (#C24D35), because any lighter gradient top pulls the cream label below 4.5:1. Dark mode keeps a lighter top.
- **Image sources.** Every image reads "Source not recorded. Owner to confirm before release." See `assets/SOURCES.md`.

*Decisions by the owner on top of the report*
- **Email is confirmed by a six-digit code typed on the site, not by a link**, so the person never leaves the site. This replaces the link-based confirmation in S3, S4 and S5 of the report: the "Check your email" screen is now six boxes, Verify and Resend; the expired state reads "This code has expired"; the unconfirmed sign-in offers "Send a new code". Password reset still uses a link.
- **The Owner tag stays inside the name field**, at its right end. The report asked to remove the padding made for the old switch; the padding is smaller instead, sized to the tag, so typed text never runs under it.

*Not changed, as the report asked* (section 4 of the report): the signed-in shell; property list, detail, add and edit screens; units and set-up screens; tag screens; the close dialog; Starred; History; Account; the style guide and component specs; the landing page's structure and footer; photographs; French.

*Still open*
- Backend answers: code length, expiry and attempt limit; whether verifying the code signs the person in; the password rule; the wait after too many tries.
- Whether password reset should also move to a code.
- Real testimonials; the Professional plan label; the footer; French; real Terms and Privacy text; the source of every image.

## 2026-11-15

**Public screens approved** (sign up, sign in, forgot password, link sent, new password, expired link, not found, error) as `screens/public-flow.html`. It is the owner's version; the design agent's earlier canvas boards and page were set aside.
- Sign up has three things to type: name, email or phone, password. The Owner / Tenant switch sits at the right of the name field. No strength bars, no terms checkbox (one short line instead), no confirm-password.
- Input focus ring is coral. Other focus rings are unchanged.
- Each screen holds only what is needed to take it in at a glance; extra fields come later, after sign-up.
- Not in the prototype yet: French, the password rule text (the backend rule is unknown; the page uses a placeholder minimum of 8), and whether sign-up needs both email and phone.
- Note: the backend has no tenant accounts yet, so the Tenant option needs a decision (hide it, or accept it and hold the account).

## 2026-11-14 (later)

- **Groups** confirmed as the name for named sets of properties (French: Groupes). Provisional: the owner will say if a better name appears.
- **Professional plan** left exactly as it is (shown, disabled, "coming soon").
- **Testimonials** shown as if real, for design review, until the owner supplies real ones. They are placeholders: the page carries a PLACEHOLDER comment and `copy/copy-master.md` section 8 lists replacing them as a release requirement. They must not ship as real customers.
- **Sample data** in the product mocks localised to Cameroon (Douala neighbourhoods, monthly rents of 120,000 to 400,000 CFA).
- **Footer** untouched until the owner treats the whole area.
- Landing file is now `landing/assets-landing-v11.html`.

## 2026-11-14

**Wording fixed and applied.** The final landing wording (both audiences, balanced tone) is applied as `landing/assets-landing-v10.html` and recorded in `copy/copy-master.md`, with the shared vocabulary, the app labels for release 1, a claims register and the open items.
- Pricing: Starter free at 0 CFA with a live button; Professional shown, disabled, "coming soon", no price.
- Known errors fixed: ₦ and $ replaced by CFA; purchase price, purchase date and base rental amount removed from mocks; "Delete Asset" became Close Property; landlord wording removed; unverifiable claims removed.
- Photography is a launch blocker, handled last or almost last; the 452 by 336 placeholder stays until then.
- Still awaiting the owner: the new name for Collections (recommendation: Groups), real testimonials, Professional plan details, French.

## 2026-11-10

**Settled by the owner**
- Palette: cream, navy, coral. Both light and dark modes ship.
- Colour fixes accepted: deeper action fill, a separate coral text colour, stronger field borders (see `tokens/contrast.md`).
- Currency shown as CFA.
- Pricing and testimonials appear at launch. (Testimonials must be real people; pricing needs real plans. The only pricing is the Starter plan, free at 0 CFA; the second plan is shown but not clickable and marked as coming soon.)
- No members screen in iteration 1.
- The owner reviews the French.
- Rent payments stay in the product and on the landing page; they are not marked as unavailable.
- Land is a fourth property type, beside residential, commercial and industrial.
- Landing page: the structure and design concept (v8, edited as v9) are closed. Words and images are still to be finalised.

**Vocabulary (provisional, to be revisited; labels live in the one copy file)**
- Audiences: Property Owners and Tenants, spoken to equally; tone: balanced (simple, professional, welcoming).
- Main record: Property. Rentable part: Unit in the interface, Rental Space when explaining.
- "Settlements" means the property or estate area, not money. Main navigation name proposed: Properties.
- Money terms (Rent Payments, Rental Income, Outstanding Rent, Expected Rent, Payment Receipt) are proposed; rent collection is a separate idea from the product's groups.
- The feature called Collections in the engineering documents is to be renamed. Recommendation: **Groups** (French: Groupes). **Awaiting owner confirmation.**

**Landing page, four problems (final structure, wording is draft)**
Occupancy: which property is still vacant. Rent payments: who still hasn't paid rent. Multiple properties: how do I track all these properties. Tenant records: where are my tenants' details.

**Open**
- Product name (Assets or Settlements) and the tenant or client word.
- Whether the new app uses Tailwind (tokens are plain CSS variables and work either way).
- The design-system map document still says Collections in its screen map; update after the rename is confirmed.
- Real photographs. The single building photo in the landing is 452 by 336 pixels and is cropped eight ways; it is a placeholder.
- A matching rendered illustration for Land (the current one is a simple flat drawing).
