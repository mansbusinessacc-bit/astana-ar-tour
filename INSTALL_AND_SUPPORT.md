# Astana AR Tour 1.0.0 — Installation, startup and support

**Live site:** https://mansbusinessacc-bit.github.io/astana-ar-tour/
**Tester mode (Sales / QA):** https://mansbusinessacc-bit.github.io/astana-ar-tour/?test=1

## 1. Installation

### For guests and pilot users
Nothing needs to be installed. It is a website that works on any modern phone or computer.

- **Phone:** open the link in Chrome (Android) or Safari (iPhone).
- **Optional, quick access from the home screen:**
  - Android/Chrome: menu ⋮ → **Add to Home screen**.
  - iPhone/Safari: Share □↑ → **Add to Home Screen**.

### For IT (hosting and updates)
- The site is hosted on GitHub Pages from the `main` branch of `mansbusinessacc-bit/astana-ar-tour`. There is no build step and no server.
- To update, edit the files and run `git push`. The site updates in about 1 minute.
- Content lives in `js/data.js`: tours, hotels, sights, lunch venues, guide, contacts, reviews.
- To run locally: in this folder run `python -m http.server 8000`, then open http://localhost:8000.
- To check a release: start the local server on port 8768, then run `node tests/e2e.mjs <temp folder>` (needs Microsoft Edge). Expected result: **61/61 PASS**. To test the live site, add `BASE=https://mansbusinessacc-bit.github.io/astana-ar-tour/index.html` before the command.

## 2. Startup (first use)

1. Open the link. The home page shows the tours, the guide, how it works, reviews and contacts.
2. Choose a path:
   - **Book a guided tour**: a 2-day / 1-night tour with a minibus, guide, lunch and hotel;
   - **Explore on my own**: answer 3 questions and get your own route.
3. When the browser asks, **allow location and camera**. They are needed for navigation and AR scans.
4. On a phone, use the **bottom menu** (Home · Tours · Plan route · My route · Help). On a computer, use the top menu.
5. Step-by-step help is always in **Help**.

Requirements: a phone with a rear camera and GPS, mobile data, battery ≥ 80% or a power bank.

## 3. Support

| Level | Who / where | When |
|---|---|---|
| 1. Self-help | **Help** page in the app (step-by-step guides) | "How do I…?" |
| 2. Support line | **Contact** page: phone, WhatsApp, email, Daily 09:00–20:00 | Booking questions, app problems |
| 3. Guide on tour day | Number on the booking ticket | Delays, lost from the group, on-route problems |
| 4. Emergency | **112** (unified) · 103 ambulance · 102 police · 101 fire | Health, safety, theft |

### Common problems and fixes

| Problem | Fix |
|---|---|
| AR scan doesn't recognise the landmark | Go to the scan spot (see the place card), follow the 3-step checklist on the camera screen and tap **Retry**. If it still fails, tap **Skip scan**: you still get the story, the quiz and the stamp. |
| "Camera / Location is blocked" | Tap 🔒 in the address bar → allow Camera and Location → **Retry**. |
| Map does not load | Check the internet connection and tap **Retry** on the map. |
| Progress or booking disappeared | Data is stored on that phone and in that browser. Do not use private / incognito mode. |
| Booking failed | Nothing is charged. Tap **Retry booking**, or call support. |

### Reporting a bug (for IT)
Send:
- a screenshot;
- the build number (bottom of the home page, "Build 2.0.0");
- the phone and browser;
- what you tapped.

### Before public launch: replace the placeholders in `js/data.js`
- `CONTACT`: the real support phone, WhatsApp and email. These are currently demo values.
- `REVIEWS`: real guest reviews. These are currently examples, labelled as examples.
- `GUIDE`: the guide's profile, confirmed by Tour Operations / HR.
- `price` per tour: from Finance. Currently "Price on request".
- *History and Culture* tour times: from Tour Operations. Currently "Time TBC".
