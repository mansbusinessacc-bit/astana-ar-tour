# Astana AR Tour — Data Protection and Reliability

Prepared by: IT Department · December 2026 · Build 2.0.0
Live site: https://mansbusinessacc-bit.github.io/astana-ar-tour/

In the pilot, the website has no server and no database, and it takes no online payments. Most risks are low for that reason. Each section below covers two things: what protects users **now**, and what IT will add **before public launch**, when bookings and payments move to a server.

## 1. Customer data protection

**Now (pilot)**
- **What we collect is kept to a minimum.** A booking asks only for a name and phone number; email is optional. The site does not ask for an ID, passport or address.
- **Data stays on the guest's phone.** Bookings, visited stops and points are saved only in that phone's browser (local storage). Nothing is sent to us or to anyone else.
- **Camera and location are used on the device.** The camera picture and GPS position are used to recognise landmarks and show directions. They are not uploaded or stored, and the browser asks the guest for permission first.
- **Encrypted connection.** The site works only over HTTPS. Plain HTTP is redirected to HTTPS, and HSTS is switched on.
- **Safe display of entered text.** Names and phone numbers are escaped before they are shown, so text typed into the form cannot run as code.
- **Usage statistics contain no personal data.** Analytics events record actions only (mode chosen, route built, PDF downloaded), never names or phone numbers.

**Before launch**
- Ask for clear consent and publish a privacy policy, as required by Kazakhstan's Law on Personal Data and Their Protection. The law also requires personal data of Kazakhstan citizens to be stored on servers in Kazakhstan, so the future booking database will be hosted there.
- Encrypt customer data on the server, and delete old booking data after an agreed period.

## 2. Secure payments

**Now:** the site takes no payments ("No payment now — we confirm the price with you"). No card data ever reaches us.

**Before launch**
- Accept payments only through a licensed payment provider, such as a Kazakhstan bank's e-payment gateway or Kaspi.
- The guest types card details on the provider's secure page. The site never sees or stores the card number. The provider handles card security (PCI DSS) and 3-D Secure confirmation by SMS.
- Our server records only the payment status and the provider's reference number.

## 3. Access control

**Now**
- **Who can change the site:** only one GitHub account. The code is public to read, which is common for websites, but nobody else can change it.
- **Every change is traceable:** each change is a saved, dated commit, so we can always see who changed what.
- **Tester mode is not a hidden admin area:** `?test=1` only simulates GPS and camera for testing, and any booking made in it is labelled TEST.

**Before launch**
- Turn on two-factor sign-in (2FA) for every team account.
- Protect the main branch: changes go through a review, and the automated tests must pass before release.
- Give each person only the access their role needs: Sales sees bookings, Tour Operations edits tours, IT manages the code.

## 4. Data backups and recovery

**Now**
- **The whole website is backed up in Git.** Every version is kept on GitHub and on the developer's computer. If a release breaks something, IT returns to the previous version and the site is fixed in about 1 minute.
- **Releases are tested first.** 61 automated checks run before every release, covering booking, AR, the map, errors and design.
- **Guest risk:** guests' own progress and bookings live only on their phone. If they clear the browser, that data is lost. The guide's handbook and the "Copy details for Sales" button are the current backup for bookings.

**Before launch**
- A central booking database with automatic daily backups, kept in a second location.
- A regular test that a backup can actually be restored.
- A recovery target of no more than 1 day of lost data and service back within 4 hours.

## 5. Main IT risks and solutions

| Risk | What could happen | How we reduce it |
|---|---|---|
| GPS or camera does not work | A guest cannot scan a landmark | Clear error message, **Retry**, **Skip scan** and **Switch Landmark**, so the tour is never blocked |
| No internet or the map fails to load | No map tiles | Error message with **Retry**. Progress stays saved on the phone. Links to Google Maps and 2GIS |
| An outside service is down (map tiles, fonts, map and PDF libraries) | Part of the page does not load | Library versions are fixed (Leaflet 1.9.4, jsPDF 2.5.1). Before launch, host the libraries on our own server |
| Lost data on the guest's phone | Booking or progress disappears | Booking can be copied to Sales. Before launch, a central database with backups |
| Team account is hacked | Someone changes the website | 2FA, branch protection, full change history, fast rollback |
| Fake or phishing copy of the site | Guests enter data on a fake page | One official link shared by the company. HTTPS only. No payments on the site itself |
| A new release breaks something | Guests see errors | 61 automated tests before each release, plus a 1-minute rollback |
| Breaking personal data law | Fines, loss of trust | Minimal data now. Consent, privacy policy and storage in Kazakhstan before launch |

## Summary

Today the company protects guests mainly by collecting as little as possible:
- no server, no payments and no copies of personal data;
- an encrypted HTTPS connection;
- data kept on the guest's own phone.

Failures are limited by tested releases, a full version history with 1-minute rollback, and clear error screens with alternatives at every step.

Before public launch, when bookings and payments move online, IT will add the following:
- a payment provider instead of card handling on our side;
- a protected database in Kazakhstan with daily backups;
- two-factor sign-in and role-based access;
- consent and a privacy policy under Kazakhstan law.
