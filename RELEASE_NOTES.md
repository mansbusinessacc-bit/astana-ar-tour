# Astana AR Tour — Release notes

## Build 1.0.0 (final) · 2 Dec 2026 · Rehearsal (TO-05) and pilot (TO-06) fixes

**Rehearsal (TO-05):**
- **CX: "interface slightly complex".** The simpler website and navigation were already delivered in 0.3.0.
- **Tour Operations: "one-day plan revised into a 2-day format".** Delivered in 0.4.0.

**Pilot (TO-06):** 10 participants; overall 4.1/5, website navigation 3.9/5, AR 4.0/5; 70% would recommend.

| Pilot issue | Share of participants | Fix in 1.0.0 |
|---|---|---|
| Website navigation could be confusing | 40% | A **bottom menu** on phones (Home · Tours · Plan route · My route · Help) highlights the current section. A Help link was added to the top menu on computers. |
| Some instructions unclear | 30% | A new **Help** page with step-by-step guides for booking, self-guided routes and AR. A **"What to do now"** card on the route (Go → Scan → Play), which can be hidden. |
| AR interactions need improvement | — | A **3-step checklist** on the camera screen with live status: at the scan spot ✓, camera on ✓, point and tap Scan. |
| Want more interaction | 30% | A **stamp passport**: one stamp per completed stop, shown after the quiz and on the summary. A **photo challenge** prompt after every AR scan (+5 ★). |
| More flexible timing | 20% | **Choose the start time** of a self-guided route (08:00–15:00). All times recalculate, and lunch is only suggested between 12:15 and 15:00. |

- New document: [INSTALL_AND_SUPPORT.md](INSTALL_AND_SUPPORT.md) covers installation, startup, support levels, common fixes and bug reporting.
- Tests: **50/50** automated checks pass on the live site, including 10 new pilot checks.
- **Not received:** the SP-05 launch decision. Placeholders to replace before public launch are listed in INSTALL_AND_SUPPORT.md §3.

## Build 0.4.0-pilot · 1 Dec 2026 · New 2-day guided packages (Tour Operations)

- There are three themed guided tours, each **2 days · 1 night**: *Symbols of the Capital*, *History and Culture*, *From Akmola to Astana*.
- Every package includes a minibus for all transfers, a guide for the whole tour, lunch on both days and 1 night at a partner hotel.
- Partner hotels (guests choose one in the booking form):
  - ibis Astana 3★ (~$43 / night)
  - Altyn Eco Park 4★ (~$47)
  - Sheraton Astana 5★ (~$125)
- Each tour page has a day-by-day itinerary with times, how to get to each stop (minibus / walk / LRT) and the lunch venues with cuisine, price and hours. New venues: Farhi, Turfan, Na vostoke.
- New sights for *From Akmola to Astana*: Merchant Kubrin's House, City Square (Old Square), Monument to Khan Kenesary, Atyrau pedestrian bridge. Their coordinates are approximate and need checking on site.
- The booking stores the chosen hotel. The ticket shows both dates, the hotel and the 09:00 gathering time.
- The guided route in the app is split into Day 1 / Day 2.
- Tests: 40/40 automated checks pass, including 7 new tour checks.

**Open items:**
- *History and Culture*: the document has no day-by-day times yet. The page shows the planned sights with "Time TBC" and a note. Lunch venue: Na vostoke.
- Package prices: "Price on request" until Finance confirms them. Hotel prices are shown per night from one public listing.
- The partner discounts and the organiser checklist (minibus charter, lunch reservations) are internal. They are not shown on the public site.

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
