# Astana AR Tour — Release notes

## Build 0.3.0-pilot · 1 Dec 2026 · CX website evaluation report

| CX recommendation | What changed |
|---|---|
| Clear, detailed tour information | Each tour has its own page: overview, what you'll do, itinerary with times, included / not included, meeting point, guide and good-to-know information. The **Compare tours** table shows price, duration, start days, area, transport, walking, stops and inclusions side by side. |
| Simpler UX | The home page is a plain website: 2 main buttons, then Tours · Guide · How it works · Reviews · Contact. The tester panel is hidden from visitors (`?test=1` only). Internal "Screen N" labels are removed. The route page has one collapsible "Tips" box instead of stacked alerts. The booking form has 4 required fields, a price summary and a "no payment now" note. |
| One guide | One guide profile for all tours (experience, background, languages). It appears on the home page, the tours page, each tour page and the booking ticket. |
| Support & contact | A **Contact** page and home section with phone, WhatsApp, email, support hours, FAQ and emergency numbers. The contact line also appears under the booking form and on the ticket. |
| Reviews & icons | A reviews section was added. Icons now carry text labels: ‹ Back, Help, ★ … pts, ◎ My location, 📷 AR scan, ✕ Close, and a map legend. |

**Needs real data before public launch** (all in `js/data.js`):
- `CONTACT`: the phone, WhatsApp and email are pilot placeholders (`demo: true`).
- `REVIEWS`: these are example texts labelled as examples. Replace them with real pilot feedback.
- `GUIDE`: confirm the name, experience and background with Tour Operations / HR.
- `price` per tour: the site shows "Price on request" until Finance provides prices. `included` / `notIncluded` for Packages 1–2 must be confirmed.
- The Figma UX review was not done (no Figma access in this build).

Tests: 33/33 automated checks pass, including 7 new CX checks.

---

## Build 0.2.0-pilot

Owner: IT · Prepared 23 Nov 2026 · Final application readiness: 29 Nov 2026 · Project completion: 1 Dec 2026

## Status against the IT delivery cards

### Card 1 — MVP integration (deadline 17 Nov, overdue)

| Completion criterion | Status | Notes |
|---|---|---|
| Recognition of Baiterek, Khan Shatyr and the Main Mosque | **Done (location-based)** | A landmark is recognised when the visitor is within 150 m of its scan spot (GPS accuracy ≤ 75 m) and, on phones with a compass, the camera faces it (±35°). Scan spots are in `js/data.js → recog` and **must be confirmed on site by Tour Operations**. Image-based recognition is not included. |
| Approved English AR scenes | **Blocked (SP-03)** | The app shows draft scene texts. Tester mode marks them `DRAFT (awaiting SP-03)`. When SP-03 arrives: replace the `ar` / `desc` texts and set `CONTENT.arScenesApproved = true`. |
| Navigation | **Done** | Live distance, walking ETA, direction and arrival detection for the next stop. Opens in Google Maps or 2GIS. |
| Saved visit progress | **Done** | Saved on the device. Includes visit times, quests, points and bookings, a state-version migration, and a warning when storage is blocked. Server sync is not included. |
| Usable error and retry states | **Done** | Camera blocked or missing, location blocked / timed out / weak, too far from the scan spot, wrong direction, scan timeout, map tiles offline, booking failure, unexpected screen error. Each one explains the cause and has Retry (and Skip scan in AR). |
| Booking journey testable with Sales | **Done (pending SA-03)** | Includes field validation, the Monday rule for Package 3, a failure state, confirmation with reference, the My bookings list, cancellation, "Copy details for Sales", and TEST-flagged bookings. Bookings stay on the device; there is no backend or payment yet. **SA-03 requirements were not received** — fields and rules may change. |
| CX-03 feedback | **Blocked** | Not received. |

### Card 2 — Stabilisation (deadline 24 Nov)

| Item | Status |
|---|---|
| Critical issues from internal rehearsal (TO-05) | **Blocked** — report not received |
| External usability findings (CX-04, CX-05 prioritised report) | **Blocked** — reports not received |
| Retest affected functions | Automated end-to-end run: **22/22 pass** (see TESTING.md) |
| Publish stable build to the pilot team | **Waiting for decision** — hosting target and go-ahead from the department lead |

### Ownership
The department lead names the individual executor in the shared HR tracker. This was not done in this build.

## How testers use this build
Open the app with `?test=1` (for example `https://<host>/?test=1`), or turn on **Tester mode** on the home screen.
Then pick a simulation (all OK / too far / weak GPS / GPS denied / camera denied / booking fails). This lets you test every state without being in Astana.

## Known limitations
- Coordinates are approximate. The Main Mosque is assumed to be the **Astana Grand Mosque** — confirm this.
- Prices (Finance), guide contacts, the hotline and bus numbers are placeholders.
- Bookings are local to the device. Sales cannot see them centrally — use "Copy details for Sales".
- The compass works only on phones. On desktop the direction check is skipped.
