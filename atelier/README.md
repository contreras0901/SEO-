# Atelier Launch Co. website: private preview and production build

**Live site:** `atelierlaunchco.com` (Netlify, deployed from an account that is not connected here). **Nothing in this folder is published.** The live site, DNS, forms and payment links are untouched.

| Folder | What it is |
|---|---|
| `preview/` | The private preview as it is served in the Claude artifact (`https://claude.ai/artifact/3CWRAJMdDXZRHMNQ7VWGwx`, owner-only). Relative `.html` links, `noindex`, a preview bar, and dashed review notes (`.rv`, `.rv-box`) that are not for visitors. `review.html` holds the baseline, the 20-check score, the change log, approvals and tests. |
| `site/` | The production build made from `preview/` by `tools/build.py`: review notes and preview bar removed, clean addresses (`/pricing`, `/work/ethereal`), the live GA4 tag (`G-95H2SH44RC`), `sitemap.xml`, `robots.txt`, `_redirects`, `netlify.toml`. Upload to a **separate Netlify test site first**, send one test inquiry, then decide. |
| `tools/` | `rechrome.py` (live header/announce/seal/footer on every page), `home.py` (homepage rebuild), `build.py` (production build), `check.js` (923 automated checks), `shot2.js` (phone and desktop screenshots). Run from this folder with a static server on port 8765 serving `preview/`. |
| `screenshots/` | Live homepage and preview homepage, phone and desktop, 31 December 2026, plus the Ethereal story and the inquiry form on a phone. |

## Scorecard (the master prompt's 20 checks, 5 points each, strict rule)

| Category | Live site | Preview 30 Dec | Preview 31 Dec |
|---|---|---|---|
| Fit | 12 | 17 | 17 |
| Scope | 10 | 16 | 16 |
| Proof | 3 | 7 | **9** |
| Inquiry path | 5 | 15 | 15 |
| Depth | 6 | 16 | **17** |
| **Total** | 36 | 71 | **74** |

Benchmark leaders in the brief: Coastform 91, Kruse 87. Target 96. The 26 missing points: 21 need evidence or decisions only the Founder can supply (approvals of limits and copy, a traced test inquiry on Netlify, attorney review of formation wording, dated "after" figures beside the recorded baselines), 5 need an independent client story. The rest of the breakdown, check by check, is in `preview/review.html`.

## Change log, 2026-12-31 (this session)

| Area | Before | Now | Test |
|---|---|---|---|
| Look | Preview used its own header (Services dropdown, "Menu" sheet, Inquire button) and a brown preview banner | Stylesheet rebuilt from the live homepage's own CSS: sand announce bar, letter-spaced navigation that wraps into centred rows on a phone (as in the Founder's screenshot), hero with a filled and an outlined button, ivory bands, estimate card, package comparison, founder section with the seal watermark, journal list, sand closing band, newsletter, seal band, footer. Palette and typefaces unchanged. | Every page screenshotted at iPhone 14 and 1440 px; no sideways scroll |
| Homepage | Two paths, annotated project, comparison, FAQ | Same content in the live layout; estimate card back on the homepage (as live); two project cards in the live portfolio style; founder section with signature and seal | 923 checks pass |
| Project stories | Problem, changes "as described by the owner", today's screenshots | Dated change records from `ethereal/03-change-log.md` and `fixes/06-baseline-and-change-log.md`; Ethereal before (8 Oct) and after (22 Oct 2026) phone screenshots; live sites re-checked 31 Dec (Bella Mia redirects and noindex; Ethereal tap-to-call and 7 city links). Bella Mia founding year removed pending confirmation (About page says since 2014; live Atelier homepage said 2012). Business Profile baseline figures held back in a review note for the Founder's decision. | Links, images and anchors checked |
| Review notes | Score 71, 406 checks | Score 74, 923 checks, change log and approvals updated | |
| Production build | None in the repo | `site/` with clean addresses, GA4 tag, sitemap, robots, Netlify config | Rendered locally; no `.html` links or review notes remain |

## Still blocked, and why

- **Inquiry delivery through Netlify** is unproven and remains the one release blocker. The connected Netlify team ("Yvanna Contreras's team") has no projects; the live site is deployed from another account. A test site can be created on the connected team only with the Founder's confirmation.
- **Analytics on the new pages:** the live GA4 tag is carried into `site/`. Any Search Console verification tag in the live head should be checked after upload.
- Nothing was published, no DNS changed, no inquiry sent, no payment made, no customer contacted.
