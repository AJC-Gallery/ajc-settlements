# design/

Design source for the web app. Owned by the design agent and the product owner; the frontend agent builds from it in `apps/web`.

| Folder | What it holds |
| --- | --- |
| `tokens/` | `tokens.css` (colour, type, space, shape, depth, motion; light and dark), `contrast.md` (WCAG check of every pairing), `tokens.py` (generates both from one source) |
| `screens/` | `public-flow.html`: the public screens as one working prototype (sign up, confirm by code, sign in, forgot and reset password, not found, error). Every state has its own address (see INTEGRATION.md). More screens follow. |
| `styleguide/` | Not created yet. Arrives with the living style guide. |
| `copy/` | `copy-master.md`: vocabulary, applied landing wording, app labels, claims register, open items. English; French pending. |
| `landing/` | The approved landing concept (v12: `assets-landing-v12.html` and `landing.css`), kept as a reference. The real landing page is built in `apps/web`. |
| `assets/` | Photos and illustrations as separate files, and `SOURCES.md` (who made or licensed each image). WebP versions are the ones to ship. |
| `INTEGRATION.md` | For developers: how to use the tokens, the screens and their states, what the prototype fakes, and the open backend questions. |
| `DECISIONS.md` | Dated log of design decisions. Read this first. |

## Changing a colour
Edit the values in `tokens/tokens.py`, run `python3 tokens/tokens.py`, and commit the regenerated `tokens.css` and `contrast.md`. The script reports any pairing that falls below WCAG AA. Do not edit `tokens.css` by hand. The script is Python for now; the frontend agent ports it to Node later, and this section changes then.

## Starting a new design chat
Give it: `DECISIONS.md`, the design brief, the design-system map document, `tokens/tokens.css`, and the current style guide. Chats forget; these files are the memory.

## Notes
- The landing and the screens load images and tokens by relative path, so open them from inside this folder. Both load the Outfit font from Google Fonts; the real app self-hosts it. The photograph is a 452 by 336 pixel placeholder.
- `tokens.py` finds its own folder, so it runs from anywhere: `python3 design/tokens/tokens.py`. It needs Python 3 and nothing else.
