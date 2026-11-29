# Copy master (English)

Status 27 November 2026. Landing v12 and the public screens are applied. French is pending (the owner reads it). This file is the source for the shared vocabulary and for the wording of the landing page and the public screens. In the app, every label lives in the one copy file, so a change here costs one edit there. Anything in [brackets] needs a real fact.

## 1. Vocabulary (settled by the owner)

| Concept | Use | Note |
| --- | --- | --- |
| The app | Assets | |
| The record | Property | |
| Owner | Property owner | Owners only sign up for now. No tenant, co-owner or agent in screens built now. |
| Renter | Tenant | Appears on the landing as the person who pays rent. No tenant accounts yet. |
| Rentable part | Unit (screens); "rental space" (landing explanations) | |
| Property types | Residential, Commercial, Industrial, Land | Four types |
| Links between a person's properties | **Tags** (French: Étiquettes) | By city, region, colour or anything they choose. A property can carry several. Replaces "Groups" and "Collections", which are dropped everywhere. |
| The area that manages property records | Properties | |
| Ending a property | Close, Reopen | Never "delete" |
| Favourites | Starred | Five per type |
| Change trail | History | |
| Money (later) | Rent payments, Rental income, Outstanding rent, Payment receipt | Not in the first release |
| Currency | Amount, then CFA: 120,000 CFA | Never ₦ or $ |

Avoid: Groups, Collections, "landlord" in headings, occupant, delete (for properties), settlement (as money), Organization.

## 2. Property status labels (words only; no property screens are built now)

A property that is not fully set up shows only "Not set up" and how many units are set up. It gets no Vacant or Occupied; for those the owner opens the individual unit.

| Label | Means | Text |
| --- | --- | --- |
| Not set up | Registered, but its units are not fully set up | "3 units set up" (never "of 20"; the total is not known) |
| Vacant | Fully set up, and at least one unit is empty | "3 of 7 units empty" |
| Occupied | Fully set up, and every unit is occupied | "All 7 units occupied" |
| Closed | The property is no longer active | none |

Units are created one at a time, or recorded as a complete list (by typing a number, or setting up later). Land follows the same rules: bare land is "Not set up"; one unit is the whole plot; several units partition it. Until tenants exist, every unit is empty, so a fully set up building reads "Vacant, 7 of 7 units empty".

## 3. Public screens, as built

| Screen | Address | Text |
| --- | --- | --- |
| Sign up | #signup | Create your space · Your records stay private. · Your name [Owner tag] · Email · Password · Show · Create my space · Already have an account? Sign in · By continuing you accept the Terms and Privacy. |
| Check your email | #confirm | Check your email · We've sent a code to {email} · six digit boxes · Verify · Didn't receive an email? Resend · You can resend it in {n} seconds. |
| Wrong code | #confirm-wrong | That code isn't right. Try again. |
| Code expired | #confirm-expired | This code has expired · Send a new one to confirm your email. · Send a new code · Back to sign in |
| Email confirmed | #confirmed | Email confirmed · You can sign in now. · Sign in |
| Sign in | #signin | Welcome back · Email · Password · Forgot password? · Sign in · New here? Create your space |
| Sign in, email not confirmed | #signin-unconfirmed | Confirm your email first. · Send a new code |
| Forgot password | #forgot | Forgot your password? · We'll send you a link. · Email · Send link · Back to sign in |
| Link sent (reset) | #reset-sent | Check your email · If that account exists, we've sent a link. · Back to sign in · Send the link again · You can send it again in {n} seconds. |
| New password | #reset | Choose a new password · New password · Save password |
| Link expired (reset) | #reset-expired | This link has expired · Ask for a new one. · Send me a new link · Back to sign in |
| You're in (stand-in for the app) | #ready | You're in · This is where the app begins. · Sign out |
| Terms and Privacy (placeholder) | #terms, #privacy | Terms / Privacy · This page is a placeholder. The full text will be added before launch. · Back |
| Not found | #notfound | We couldn't find that page · The link may be wrong. · Go home · Sign in |
| Error | #error | Something went wrong · Try again. If it keeps happening, quote this: {8-character reference} · Try again · Go home |

**Messages.** Enter your name. · Enter a valid email. · Use at least {PASS_MIN} characters. · Enter your password. · That email or password isn't right. · Enter the {CODE_LENGTH}-digit code. · Too many tries. Try again in {n} seconds. · Password changed. Sign in. · Toasts: Code sent. · Link sent. · French comes later.

**Rules the wording follows.** Email only, no phone. Email must be confirmed before any access, by a code typed on the site, so the person never leaves it. Password reset still uses a link. Responses never reveal whether an account exists.

## 4. Landing copy as applied (v12)

**Nav:** Features · How it works · Pricing · FAQ · Sign in · Get Started

**Hero:** Property management, made easier. / Everything you need to manage your rental properties, keep track of tenants and stay on top of rent payments, all in one place. / Start Free · See how it works / Free during the beta. No card needed.

**Problems:** Managing properties shouldn't feel like this.
Occupancy: Which property is still vacant? · Rent payments: Who still hasn't paid rent? · Multiple properties: How do I track all these properties? · Tenant records: Where are my tenants' details?

**Features:** Everything starts with your properties.
Add properties with ease (Register your properties and keep their key details in one place.) · Know what's occupied (See which rental spaces are occupied and which are vacant.) · Organize spaces and tenants (Add units, assign tenants and see who occupies each space.) · **Sort your properties your way** (Tag them by city, region, colour or anything you choose.) · Track rent payments (Record payments, see what's outstanding and get receipts.) · **Easier rent payments** (Give your tenants a simple way to pay you and keep their records.) · Track your rental income.

**Property types:** Residential: Houses, apartments, duplexes, flats and rooms. · Commercial: Shops, offices, plazas, business spaces and stores. · Industrial: Warehouses, factories, workshops and industrial facilities. · Land: Plots, farmland and open sites.

**Steps:** Up and running in these simple steps.
1 Add: Add your properties. (Start by registering your houses, apartments, shops, offices, land or other properties.)
2 Assign: Add rental spaces and tenants. (Create units within each property and connect tenants to the spaces they occupy.)
3 Manage: Manage everything in one place. (Monitor occupancy, track rent payments, organize documents and keep your property information up to date.)

**Mocks.** One building, Alkazar in Bonaberi: 40 units, 36 occupied, 4 empty, labelled "Vacant · 4 of 40 units empty". No percentage, no "Active". Mock navigation: Properties · Tags · Starred · Account. Buttons in sentence case: Close property, Add property, Save property, Edit details, Back to properties.

**Testimonials:** What customers say. Three quotes shown for design review. They are placeholders, marked PLACEHOLDER in the code. [Real quotes, with permission, are required before public release.]

**Pricing:** Simple pricing.
Starter: 0 CFA · Free during beta. No card needed. · Start Free · Add and organize your properties; Units, photos and key details; Tag your properties your way; A history of every change.
Professional (left as is by the owner): Coming soon · Rent payments, receipts and tenant access for growing portfolios. · Price to be announced. · Not available yet (button disabled) · Everything in Starter; Rent payments and receipts; Rental documents and agreements; Tenant access.

**FAQ:** Do I need to be good with computers? (No. If you can use WhatsApp, you can use Assets.) · Can I use it on my phone? (Yes. Assets works anywhere, on your phone, tablet or computer.) · Is my information safe? (Your records live in your own private space. Other users can't see them, and every change is saved in a history you can read.) · Is Assets free? (Yes. During the beta, everything is free. A second plan with rent payment tools is coming soon.) · Can I add land and commercial properties? (Yes. You can add residential, commercial and industrial properties, and land.)

**Closing:** Bring all your properties under one roof. · Start Free

**Footer** (left as is until the owner treats it): Built for property owners. Designed for peace of mind. · Stay updated: Get the latest updates and product news.

**Page title and description:** Assets · Property management, made easier / Assets helps property owners manage rental properties, track occupancy and keep rent payments in one place.

## 5. App labels for the first release (proposed)

- **Navigation:** Properties · Tags · Starred · Account · Sign out
- **Actions:** Add property · Save property · Cancel · Edit details · Close property · Keep it open · Reopen property · Try again · Back to properties
- **Status:** the four labels in section 2.
- **Stars:** Starred · Add to starred · You can star up to five {type} properties. Remove one to add another.
- **Empty:** No properties yet. Add your first property to get started. · No properties match these filters. · Nothing starred yet.
- **Closed banner:** This property is closed. You can read it but not change it. Reopen it to make changes.
- **Forbidden:** You don't have permission to {action}. Ask the owner for "{permission}".
- **Not found:** We couldn't find that page. (Same text whether it is missing or not yours.)
- **Error:** Something went wrong. Try again. If it keeps happening, quote this: {reference}.
- **Close dialog:** Close this property? · Here is what will change: {the server's consequences, word for word} · Close property · Keep it open

## 6. Later (not for build now)

- **For tenants:** Make rent payments with ease, access payment records and stay up to date with your rental information.
- **For property owners and tenants, two sides:** One platform. Two sides. Less stress.
- **Features intro:** Bring your properties together in one organized workspace. Whether you manage a family home, several apartments, shops or a commercial building, Assets helps you stay organized.
- **Stay in control list:** Properties · Occupied spaces · Vacant spaces · Rental income · Upcoming rent payments · Outstanding rent.
- **Closing line:** Whether you manage one property or several, Assets helps make property management clearer, more organized and less stressful.

## 7. Claims register: what each landing promise depends on

| Landing promise | Depends on | Release |
| --- | --- | --- |
| Add properties, units, photos, history; four property types; private space | Properties, units, history, spaces | First release |
| Tags | The collections module, relabelled | First release |
| Vacant, occupied, "x of y units empty" | Units; occupancy needs tenancies | Vacant only until tenancies exist |
| Assign tenants, tenant records | Tenancies | Later |
| Rent payments, receipts, outstanding rent, rental income | Money | Later |
| Tenants pay rent, tenant access | Tenant access and money | Later |
| Rental documents and agreements | Documents vault | Later |
| Starter free during beta, 0 CFA | Entitlements seam | Live at launch |
| Professional plan | Rent payments and the above | Shown, disabled, "coming soon" |

The owner has decided rent paying stays on the page. This table records what the page promises against what ships when, so launch dates and the page stay aligned.

## 8. Errors found and fixed (v10 to v12)

- ₦ and the dollar icon replaced by CFA and a neutral banknote icon.
- Purchase price, purchase date and base rental amount removed from the mocks (money is out of the first release).
- "Delete Asset" became Close property; "Back to Settlements" became Back to properties; "Organization" became Account; "Contact us" became Properties · Tags · Starred · Account.
- "Landlord" and "and tenants" removed from the page description and footer.
- Unverifiable claims removed: "Secure & reliable", "Email support", "Priority support", "Up to 3 properties", "Most popular", "Cancel anytime", "Nobody else can see them".
- Contradictory mock numbers (36 units beside 36 occupied and 4 vacant) replaced by one consistent building of 40 units.
- Sign-up: the Owner / Tenant switch is now a fixed Owner tag; email only; confirmation by a typed code.

## 9. Before public release

1. Replace the testimonials with real ones and remove the PLACEHOLDER comment (search the page for that word).
2. Replace the placeholder photograph (a launch blocker, scheduled late). Record every image source in `assets/SOURCES.md`.
3. Decide what the "Coming soon" label on the Professional plan should say.
4. Finish the footer: real pages or remove the links. Write the real Terms and Privacy pages.
5. Complete and review the French.
6. Re-check the claims register in section 7 against what actually ships.
