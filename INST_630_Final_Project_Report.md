# INST 630 Final Project Report

**Project Title:** TerpLink Mobile (*TerpEvents*)  
**Author:** Jahnavi Sharma (`jahnavi5@umd.edu`)  
**Course:** INST 630 — Programming Human-Centered Interfaces (Fall 2026)  
**Instructor:** David E. Patrick  
**Date:** December 17, 2026  
**GitHub Repository:** [FinalProject-INST630](https://github.com/jahnavi5-umd/FinalProject-INST630) (`https://github.com/jahnavi5-umd/FinalProject-INST630`)  
**Published Site:** [TerpEvents](https://terpevents-ui.vercel.app/) (`https://terpevents-ui.vercel.app/`)  

---

## 1. Purpose and Intended Audience

**TerpLink Mobile (*TerpEvents*)** is a responsive, mobile-first web application designed to reimagine how University of Maryland (UMD) students discover, filter, RSVP to, and manage campus events and student organizations.

While UMD's official TerpLink portal serves as the central administrative directory for registered student organizations, its desktop-oriented interface can be cumbersome on phones. Students frequently miss club meetings, cultural showcases, career mixers, and free-food events because browsing requires navigating cluttered menus and slow page reloads. TerpLink Mobile closes that engagement gap with a fast, accessible, social-feed-inspired web app that adapts seamlessly across phones, tablets, and desktops.

### Intended Users

1. **UMD Undergraduate & Graduate Students (`@umd.edu` / `@terpmail.umd.edu`):** Discover upcoming events, filter by category or free-food perks, get a personalized *For you* feed, RSVP in one tap for a digital admission pass, export events to external calendars, and join organizations.
2. **Student Organization Leaders:** Request new student organizations, publish/edit/delete campus events, manage capacity limits, and pick cover photos.
3. **Campus Administrators (`jahnavi5@umd.edu`):** Review pending student organization requests, approve or reject submissions with transparent feedback, manage all groups and events, and feature a spotlight event as the Home hero banner.

---

## 2. Features Delivered vs. Approved Proposal

Every feature outlined in the original [Final Project Proposal.txt](./Final%20Project%20Proposal.txt) — as well as all remaining items deferred from the [November 13 Checkpoint Report](./INST_630_Final_Project_Checkpoint_Report.md) (`/discover`, `/profile`, `/admin`, and GitHub/Vercel deployment) — has been implemented and verified.

| Proposed Feature / Page | Delivered Implementation | Status |
| :--- | :--- | :--- |
| **Campus Login (simulated or API-ready)** | `/login` with strict `@umd.edu` / `@terpmail.umd.edu` domain gate: live Google Identity Services + Express JWT verification in full-stack mode, and simulated account chooser + custom email validation in standalone Live Server mode. | **Complete** |
| **Home / Personalized Event Feed** | `/` with time-aware greeting, featured hero banner, search bar, 6 category pills, sort dropdown, horizontal scroll-snap cards on mobile, and a personalized **For you** ranking (`prioritizeForUser()`) boosted by saved favorite categories and followed organizations. | **Complete** |
| **Explore / Search Page (`/discover`)** | Full-catalog keyword search, clear-search button, 10 category pills with live counts computed via `Array.prototype.reduce` (`countEventsByCategory()`), synced category dropdown, sort dropdown, and quick *+ Create event* button. | **Complete** |
| **Event Details & One-Tap RSVP / QR Pass** | Accessible bottom-sheet modal (`renderRsvpModal()`) with description, host org, attendee/capacity counters, Google Maps campus directions link (`campusMapsUrl()`), 1-tap RSVP with capacity check, and deterministic 6×6 **Admit One** digital QR pass. | **Complete** |
| **External Calendar Integration** | One-click export to **Google Calendar** (`googleCalendarUrl()`) and **Apple / Outlook Calendar** (`downloadICS()`, generating RFC 5545 `.ics` files with a 1-hour `-PT1H` reminder alarm). | **Complete** |
| **"My Events" / Schedule Page (`/calendar`)** | Segmented **Going** and **Saved** tabs with counts, sort dropdown, pass viewer, Google Calendar link, `.ics` download, RSVP cancellation, and unsave toggle. | **Complete** |
| **Organization Directory & Profile (`/groups`)** | Searchable club directory with category/sort dropdowns, 1-tap Join/Leave toggle, Organization Profile modal (`renderOrgDetailModal()`) with upcoming lineup, and **My Groups & Events** management tab. | **Complete** |
| **Leader / Admin Event & Group Management** | Validated Create/Edit Group (`renderGroupModal()`) and Create/Edit Event (`renderEventModal()`) modals with cover photo presets, date/time & capacity validation, custom accessible delete confirmations (`renderConfirmModal()`), and admin-only hero feature checkbox. | **Complete** |
| **Profile & Settings Page (`/profile`)** | Verified UMD badge, live Going/Saved/Groups stats, favorite category pills (persisted in `localStorage`), 3 notification switches (`role="switch"`), Admin/Normal view toggle, *Reset sample demo data* (standalone mode), and *Sign out* / *Sign out of all devices*. | **Complete** |
| **Admin Approval Portal (`/admin`)** *(extended scope)* | Dashboard with summary stats (pending/approved orgs, events, users), **Pending Approvals**, **All Groups** (status filter), and **All Events** (category filter) tabs, plus approve/reject actions using a custom rejection-reason modal (`renderPromptModal()`). | **Complete** |

---

## 3. Architecture, Technologies, and Libraries

### MVC-Inspired Frontend Organization (`client/`)

The frontend is built with **HTML5**, **CSS3**, and **Vanilla ES6 JavaScript modules** separated cleanly into data/model, view, and controller modules:

* **Model / Data Layer:**
  * `client/js/api.js` — Fetch wrapper supporting both the live Express REST API (`/api/*` with `httpOnly` cookie + Bearer token fallback + CSRF `X-Requested-With` header) and automatic standalone Live Server mode detection.
  * `client/js/demoStore.js` — Standalone client-side store that fetches `./data/seed.json` using `fetch` + `async/await` and persists all changes (users, events, organizations, RSVPs, bookmarks, approvals) in `localStorage`.
  * `client/js/format.js` — Pure data/utility helpers: timezone-aware `Intl.DateTimeFormat` formatting, `filterEvents()`, `sortEvents()`, `countEventsByCategory()` (using `reduce`), `prioritizeForUser()`, `resolveAssetUrl()`, `escapeHtml()`, `googleCalendarUrl()`, and `downloadICS()`.
* **View & Reusable Control Layer:**
  * `client/index.html` & `client/css/{reset,index,app}.css` — Semantic HTML5 shell, CSS Custom Properties, CSS Grid & Flexbox layouts, horizontal scroll-snap carousels, and responsive breakpoints (`<= 900px` and `<= 640px`).
  * `client/js/icons.js` — Inline SVG icon helpers (marked `aria-hidden="true"`).
  * `client/js/dropdown.js` — Custom viewport-aware, keyboard-navigable dropdown (`ArrowUp`/`ArrowDown`/`Enter`/`Space`/`Escape`, `role="listbox"`).
  * `client/js/modals.js` — Focus-trapped modal dialogs (RSVP/Details, Org Profile, Create/Edit Group, Create/Edit Event, and custom Confirm/Prompt dialogs replacing native `window.confirm` and `window.prompt`).
* **Controller & Page Views Layer:**
  * `client/js/main.js` — Centralized application state, dual router (History API on `localhost:3000`/Vercel; hash routing `#/...` on Live Server so relative paths and page refreshes never break), splash lifecycle, shell chrome, delegated click/keyboard listeners, and all 6 page views.

### JavaScript Fundamentals Demonstrated

* Block-scoped `const` and `let` with ES6 modules (zero unintended globals).
* Array methods used purposefully across real features: `map`, `filter`, `reduce`, `forEach`, `find`, `some`, `sort`, `Array.from`.
* Data structures: `Set` (saved events, followed orgs, favorite categories), `Map` (RSVP pass codes), plain objects, and `Promise.all` / `Promise.allSettled`.
* `async`/`await` with `try`/`catch`/`finally` error handling, loading skeletons, inline validation alerts, and toast notifications.
* `localStorage` persistence for user preferences, admin view mode, and standalone demo state; `sessionStorage` for API Bearer token fallback.

### External APIs, Backend, and Libraries

| Technology / Library | Purpose |
| :--- | :--- |
| **Google Identity Services** (`gsi/client`) & `google-auth-library` | Secure UMD Google OAuth sign-in & server-side ID token verification |
| **Google Fonts** (`DM Sans`, `Manrope`) | Geometric typography matching the TerpLink visual design |
| **Google Calendar Template URLs & RFC 5545 `.ics`** | One-click export of RSVP'd events to external calendars |
| **Google Maps Search URLs** | Walking/building directions to UMD College Park venues |
| **Node.js, Express, Mongoose, MongoDB** (`server/`) | Optional full-stack REST API with `helmet`, `cors`, `cookie-parser`, `express-rate-limit`, `express-mongo-sanitize`, `jsonwebtoken`, `dotenv`, and `mongodb-memory-server` |
| **Prettier** (`.prettierrc`) | Consistent code formatting across HTML, CSS, JS, and JSON |
| **Concurrently** | Runs `server/` and `client/` together during full-stack development |

---

## 4. How to Run the Application

### Method A: VS Code Live Server (Fastest — Zero Setup)

1. Open the repository folder (or `client/`) in VS Code.
2. Right-click **`index.html`** (which redirects cleanly to `./client/index.html`) or **`client/index.html`** and select **Open with Live Server**.
3. The app automatically enters **standalone demo mode**, loads 7 organizations (6 approved + 1 pending) and 9 events across all categories from `client/data/seed.json`, and saves edits to `localStorage` with **no console errors**.
4. Sign in using a quick demo button or any `@umd.edu` / `@terpmail.umd.edu` email:
   * **Student:** `alex.terp@terpmail.umd.edu`
   * **Admin:** `jahnavi5@umd.edu` *(open Profile and flip the **Admin** switch to access the Admin Dashboard and edit/delete controls)*
   * **Blocked External Visitor:** `visitor@gmail.com` *(verifies that non-UMD emails are rejected with a 403 error message)*
5. Use **Profile → Reset sample demo data** to restore defaults after testing.

### Method B: Full-Stack Local Mode (`server/` + `client/`)

```bash
npm run install:all
npm run dev
```

* Frontend dev server: `http://localhost:3000` (proxies `/api/*` to `http://localhost:5000/api`)
* Backend API server: `http://localhost:5000` (uses `MONGODB_URI` from `server/.env` if set, or an automatic in-memory MongoDB database; set `GOOGLE_CLIENT_ID` for live Google OAuth).

### Method C: Published Live Site

Open [https://terpevents-ui.vercel.app/](https://terpevents-ui.vercel.app/) and sign in with a UMD Google account.

---

## 5. Screenshots

*Representative mobile views (`<= 640px`) captured from the running TerpLink client:*

![Mobile Home Hero Spotlight](./screenshots/screenshot-home.png)
*Figure 1: Mobile Home screen showing the personalized greeting, search bar, and featured Maryland Day hero card.*

![Mobile Picked For You Feed](./screenshots/screenshot-mobile.png)
*Figure 2: Mobile Home event feed with category filter pills, sort dropdown, and snap-scrolling event cards.*

![Mobile UMD Login Screen](./screenshots/screenshot-login.png)
*Figure 3: Mobile Login screen enforcing `@umd.edu` and `@terpmail.umd.edu` access.*

![Mobile RSVP Digital QR Pass](./screenshots/screenshot-rsvp-pass.png)
*Figure 4: Event RSVP confirmation modal displaying the Admit One digital pass and calendar export actions.*

![Mobile Create Event Modal](./screenshots/screenshot-create-event.png)
*Figure 5: Validated Create Event bottom-sheet modal with cover photo presets and custom dropdowns.*

![Mobile Groups Directory](./screenshots/screenshot-groups.png)
*Figure 6: Organizations Hub with Campus Directory and My Groups & Events tabs.*

![Mobile Calendar Page](./screenshots/screenshot-calendar.png)
*Figure 7: My Calendar page with Going/Saved tabs and quick calendar sync buttons.*

---

## 6. Accessibility, Usability, and Responsive Design

* **Semantic HTML & Landmarks:** Uses `<header>`, `<nav>` (with `aria-label` and `aria-current="page"`), `<main id="main-content" tabindex="-1">`, `<section>`, and `<article>`.
* **Skip Navigation & Heading Hierarchy:** Added a keyboard-accessible **Skip to main content** link (`.skip-link`) and visually hidden section headings (`.sr-only`) on Discover, Groups, and Admin so every page maintains a strict `h1 → h2 → h3` order without skipped levels.
* **Keyboard Operation & Focus Management:**
  * All interactive event cards and organization rows respond to both `Enter` and `Space`.
  * Custom dropdowns support `ArrowDown`, `ArrowUp`, `Enter`, `Space`, and `Escape`.
  * All modal dialogs (`role="dialog"`, `aria-modal="true"`) **trap `Tab` / `Shift+Tab` focus**, close on `Escape` or backdrop click, and **restore focus** to the triggering element upon closing.
  * Visible `:focus-visible` and `:focus-within` outlines (`2px solid var(--red)`) on buttons, links, search bars, and form inputs.
* **ARIA & Screen-Reader Support:** Descriptive `alt` text on event cover images, `aria-hidden="true"` on decorative SVG icons, `aria-pressed` on filter/bookmark buttons, `role="switch"` + `aria-checked` on Profile notification and Admin toggles, `aria-live="polite"` on toast notifications and Discover result counts, `role="alert"` on inline form errors, and explicit labels/`aria-label`s on all inputs.
* **Color Contrast & Reduced Motion:** Darkened text-red tokens (`--red-text: #b91229`) and muted text (`--muted: #5d5954`) so small uppercase eyebrows and secondary labels exceed WCAG 2.1 AA contrast (`>= 4.5:1`) on both `#f7f6f2` warm paper and `#ffffff` surfaces. Added `@media (prefers-reduced-motion: reduce)` to disable non-essential transitions and animations.
* **No Native Blocking Dialogs:** Replaced all `window.confirm()` and `window.prompt()` calls with custom accessible modals (`renderConfirmModal`, `renderPromptModal`).
* **Responsive Design:** Adapts cleanly across mobile (`<= 640px`, 5-tab fixed bottom nav, horizontal scroll-snap carousel, bottom-sheet modals), tablet (`<= 900px`), and desktop (`1240px` centered container, sticky topbar navigation with inline search).

---

## 7. Social and Ethical Considerations

Human-centered interfaces inevitably reflect choices about who belongs, whose activities are visible, and how power is distributed. Below is an analysis of who TerpLink serves, who it risks excluding, and the concrete design decisions made in response:

### 1. Institutional Access & Exclusion (Class / Community Status)
* **Issue:** Restricting sign-in to `@umd.edu` and `@terpmail.umd.edu` protects campus-only spaces from spam and unauthorized attendees, but it also excludes prospective students, visiting families, local Prince George's County residents, alumni, and some contracted campus workers (e.g., dining or facilities staff without UMD Google accounts).
* **Design Response:** When an external address is entered, the app displays a clear, respectful explanation of the domain restriction rather than a vague failure. The standalone Live Server mode enables educators, evaluators, and guests to explore the interface safely without sharing personal credentials. As a planned enhancement, campus-wide public events (like Maryland Day) could be flagged for a public read-only preview feed.

### 2. Class & Socioeconomic Equity
* **Issue:** College students experience varying levels of financial stability, food insecurity, and access to formal attire or paid tickets. Event portals that bury free resources or assume disposable income disproportionately disadvantage lower-income and first-generation students.
* **Design Response:** A dedicated **Free food** filter pill and high-visibility perk badges highlight free meals, snacks, and free admission right on the Home and Discover screens. Sample event descriptions intentionally model inclusive norms (e.g., *"Casual or business casual"*, *"Free resume feedback"*, *"All equipment provided"*).

### 3. Disability & Accessibility
* **Issue:** Heavy JavaScript SPAs frequently fail screen-reader, keyboard-only, low-vision, and motion-sensitive users through missing focus indicators, unlabelled controls, and mouse-only cards. Event listings also often omit physical or sensory accessibility info.
* **Design Response:** Implemented skip links, strict heading hierarchy, high-contrast tokens, `prefers-reduced-motion`, descriptive alt text, keyboard-accessible cards/dropdowns, and focus-trapped modals with focus restoration. Seeded events also model accessible event communication (e.g., noting open captions, a quiet lounge, and wheelchair-accessible alternatives).

### 4. Race, Culture & Representation
* **Issue:** In many campus directories, large well-funded organizations dominate the top of the feed, pushing smaller cultural, affinity, and advocacy groups out of view.
* **Design Response:** TerpLink contains no paid promotions or engagement-based boosting. All approved organizations appear on equal footing in the searchable directory, with dedicated **Cultural** and **Community** categories. The sample dataset intentionally represents diverse student communities (e.g., *Black Student Union*, *South Asian Student Association*, *Maryland Music Collective*, *Robotics @ Maryland*).

### 5. Gender, Identity & Privacy
* **Issue:** Collecting unnecessary demographic fields (such as binary gender, pronouns as mandatory fields, or age) can alienate transgender and non-binary students and create sensitive data liabilities.
* **Design Response:** TerpLink collects zero demographic attributes and uses gender-neutral copy throughout. In full-stack mode, it stores only the minimum Google OAuth identity fields (name, email, optional avatar), uses `httpOnly` `SameSite=strict` JWT cookies, avoids third-party analytics or ad trackers, and provides a one-click **Sign out of all devices** control (`POST /api/auth/logout-all`) for shared-device safety.

### 6. Algorithmic & Moderation Bias
* **Issue:** Opaque "For You" feeds can create filter bubbles, and vesting club-approval authority in a single admin creates a risk of subjective gatekeeping.
* **Design Response:** The **For you** ranking (`prioritizeForUser()`) is strictly transparent and user-controlled — it simply boosts events matching the student's own explicitly chosen favorite categories and followed organizations, and users can switch to **All events**, **Soonest first**, or **Title (A–Z)** at any time. In the Admin Dashboard, rejecting a group opens a structured note modal (`renderPromptModal()`) whose reason is shown back to the student alongside an **Edit & resubmit** button, promoting accountability and due process.

---

## 8. Key Challenges and Solutions

1. **Dual-Mode Execution (Live Server vs. Full-Stack Express API):** Opening a frontend wired directly to `/api/*` in VS Code Live Server normally triggers console 404 errors and blocks login behind Google OAuth configuration. We solved this by creating `client/js/demoStore.js` (backed by `client/data/seed.json` + `localStorage`) and updating `client/js/api.js` to detect Live Server / static origins automatically while keeping full Express + MongoDB + Google OAuth behavior unchanged on `localhost:3000` and Vercel.
2. **Relative Asset Paths & SPA Routing:** Leading-slash paths (`/css/app.css`, `/images/...`) and `history.pushState("/login")` break when Live Server serves from a subfolder like `/client/index.html`. We switched all client asset references to `./` relative paths, added a root `index.html` redirect, created `resolveAssetUrl()` for dynamic image URLs, and added automatic hash routing (`#/login`, `#/discover`, etc.) in standalone mode while keeping clean path URLs on Vercel.
3. **Accessible Modals & Eliminating Native Dialogs:** Native `window.confirm` and `window.prompt` interrupt accessibility flows and break visual consistency. We replaced them with Promise-based `renderConfirmModal()` and `renderPromptModal()` helpers and upgraded `bindModalDismiss()` with `Tab` focus trapping and focus restoration.
4. **Preserving Client-Side Validation During Merge:** When merging the full 6-page feature code with the checkpoint build, we restored strict client-side date/time (`endsAt >= startsAt`), integer capacity (`1–50,000`), and safe image URL validation in `renderEventModal()` so bad inputs are caught gracefully without throwing `RangeError` or crashing.

---

## 9. Testing and Verification

| Check | Scope / Command | Result |
| :--- | :--- | :--- |
| **Prettier Formatting** | `npm run format` / `npm run format:check` | **Pass** — All HTML, CSS, JS, and JSON files formatted cleanly. |
| **JavaScript Syntax Check** | `node --check` on all 26 `.js` files in `client/` and `server/src/` | **Pass** — 26/26 passed, 0 syntax errors. |
| **Seed JSON Validation** | Parsed `client/data/seed.json` and checked all image paths exist | **Pass** — 7 organizations, 9 events, all 4 local images verified in `client/images/` and `client/dist/images/`. |
| **Static Bundle Build** | `npm run build` (`client/build.js`) | **Pass** — Built cleanly to `client/dist/` including `data/seed.json` and updated `vercel.json`. |
| **Standalone Store & Helpers** | Automated Node smoke test of `demoStore.js` & `format.js` | **Pass** — Verified config, `null` pre-login user, 403 rejection of `@gmail.com`, student login, 9 events loaded, `reduce` category counts, RSVP pass generation, bookmark save, pending student group creation, admin login & approval, `resolveAssetUrl`, `prioritizeForUser`, and `resetDemoData`. |
| **Code Audit (Lint/Hygiene)** | Searched `client/js/` for `window.alert`/`confirm`/`prompt`, `onclick=`, `client_sim`, and absolute `/images/` | **Pass** — Zero native dialogs, zero inline `onclick`, zero stale `client_sim` references. |
| **Live Server & HTTP Serving** | Served repo root on local static HTTP server (`127.0.0.1:5505`) simulating VS Code Live Server | **Pass** — Verified HTTP `200` on `/index.html`, `/client/index.html`, CSS, JS modules, `seed.json`, and all 4 images. *(See final assistant verification log / manual browser check.)* |

---

## 10. Known Issues and Next Steps

* **Scannable QR Codes:** The **Admit One** QR pass currently renders a deterministic 6×6 decorative pattern derived from the pass code (`qrCells()`). A future release could integrate a lightweight ISO/IEC 18004 QR generator (e.g., `qrcode`) for door-scanner check-in.
* **Further Modularization of `main.js`:** While `client/js/` separates data, helpers, icons, dropdowns, modals, and controller code, `main.js` remains large (~2,900 lines). Splitting each of the 6 pages into `client/js/pages/*.js` would improve long-term maintainability.
* **Real-Time Push Notifications:** Profile notification toggles currently persist in `localStorage` as user preferences; wiring them to the Web Push API or email digests via the backend is a planned next step.
* **Multi-Admin Governance:** Expanding `/admin` to support multiple delegated student-affairs administrators and an approval audit log would further reduce single-reviewer bias.

---

## 11. AI Use Acknowledgement and Annotation (ACM Standard)

> [!NOTE]
> *Author reminder: Please review this section before submitting on Canvas and adjust tool names, dates, or percentages so it accurately reflects your own workflow.*

In accordance with the **INST 630 syllabus** and the **ACM Policy on Authorship** regarding generative AI disclosure, the author acknowledges the use of AI-assisted development tools during the design, implementation, and refinement of this project. All code, design choices, and written claims were reviewed, tested, and accepted by the author, who takes full responsibility for the final submission.

| AI Tool | How It Was Used (Annotated Scope) | Location / Files Affected | Human Review & Oversight |
| :--- | :--- | :--- | :--- |
| **Figma Make** | Assisted in generating the initial visual UI prototype, color palette tokens, and mobile layout concept. | Design tokens & base layout in `client/css/index.css` | Author defined the project concept, selected layout direction, and adapted tokens to UMD branding. |
| **Google Antigravity (AI Coding Assistant)** | Assisted with migrating the final multi-page client code into the repository root, adding the standalone Live Server demo store (`demoStore.js` & `seed.json`) and hash-routing fallback, updating relative asset paths, replacing `window.confirm`/`window.prompt` with custom focus-trapped modals, adding accessibility improvements (skip link, ARIA attributes, contrast tweaks, keyboard handlers, `prefers-reduced-motion`), configuring Prettier, and drafting/editing documentation. | `client/js/api.js`, `demoStore.js`, `format.js`, `modals.js`, `main.js`, `client/data/seed.json`, `client/index.html`, `index.html`, `client/css/*.css`, `client/build.js`, `.prettierrc`, `README.md`, `INST_630_Final_Project_Report.md`, `INST_630_Final_Project_Presentation.md` | Author supplied the final approved code, proposal, and rubric; author reviewed changes, verified functionality, and remains responsible for all submitted work. |

---

## 12. Third-Party Code, Libraries, and Source Credits

* **Google Identity Services:** https://developers.google.com/identity/gsi/web (Apache 2.0 / Google Terms)
* **Google Fonts (`DM Sans` & `Manrope`):** https://fonts.google.com/ (SIL Open Font License 1.1)
* **Google Calendar Template URL Format:** https://calendar.google.com/
* **Google Maps Search URL API:** https://developers.google.com/maps/documentation/urls/get-started
* **RFC 5545 iCalendar Specification (`.ics`):** https://datatracker.ietf.org/doc/html/rfc5545
* **Express.js, Mongoose, Helmet, CORS, cookie-parser, dotenv, express-rate-limit, express-mongo-sanitize, jsonwebtoken, google-auth-library, concurrently, Prettier:** Open-source npm packages (MIT / Apache 2.0 / ISC licenses).
* **MDN Web Docs & W3C WAI-ARIA Authoring Practices Guide:** Reference for semantic HTML5, Flexbox/Grid, `Intl.DateTimeFormat`, `fetch`, focus trapping, `role="listbox"`, `role="switch"`, and WCAG 2.1 AA contrast guidelines.
* **Event Photography (`client/images/*.jpg`):** Placeholder campus-style event images sourced from the project's Figma Make prototype and stored locally under `client/images/` for educational demonstration.
