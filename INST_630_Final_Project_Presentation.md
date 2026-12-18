# TerpLink Mobile (*TerpEvents*) — Final Project Presentation Guide

**Course:** INST 630 — Programming Human-Centered Interfaces (Fall 2026)  
**Presenter:** Jahnavi Sharma (`jahnavi5@umd.edu`)  
**Target Length:** 6–7 minutes (plus Q&A)  
**Deliverable Reminder:** Convert these slides into PowerPoint / Google Slides (or record a screen-share walkthrough using this script) and submit to Canvas by **Sunday, December 20, 2026, 11:59 PM** to earn full credit on **C2 (15 pts)** and **A1**.

---

## Slide 1: Title Slide (0:00 – 0:20)
* **Title:** TerpLink Mobile (*TerpEvents*)
* **Subtitle:** A Human-Centered, Mobile-First Campus Events App for UMD
* **Footer:** Jahnavi Sharma · INST 630 (Fall 2026) · `https://terpevents-ui.vercel.app/`
* **Speaker Notes:** Hi everyone, I'm Jahnavi Sharma, and for my INST 630 final project I built TerpLink Mobile — also called TerpEvents — a mobile-first web app for discovering, RSVPing to, and managing University of Maryland campus events.

## Slide 2: Problem & Audience (0:20 – 1:00)
* **Problem:** UMD's official TerpLink is desktop-heavy and cluttered on phones, causing students to miss club meetings, cultural events, career mixers, and free food.
* **Goal:** Make browsing campus life as effortless as scrolling a social feed — while staying fast and accessible on phone, tablet, and desktop.
* **Three User Groups:**
  1. **UMD Students** (`@umd.edu` / `@terpmail.umd.edu`)
  2. **Student Organization Leaders**
  3. **Campus Administrators** (`jahnavi5@umd.edu`)
* **Speaker Notes:** Briefly explain why students miss events on mobile and how TerpLink serves all three roles with one unified interface.

## Slide 3: Key Features & Proposal Scope (1:00 – 1:30)
* **All 6 Proposed Screens Delivered (+ Extended Admin Portal):**
  * Splash & UMD Login · Personalized Home Feed · Discover (10 categories + live counts)
  * Event Details + 1-Tap RSVP Digital QR Pass + Google Maps + Google Calendar / `.ics`
  * My Calendar (Going & Saved) · Organizations Hub (Directory + Create/Edit/Delete)
  * Profile & Settings (Favorite categories, notification switches, Admin mode toggle)
  * Admin Dashboard (Pending group approvals with rejection-reason modal)

## Slide 4: Live Demo Walkthrough (1:30 – 3:45)
*(Switch to browser running `index.html` via VS Code Live Server or `https://terpevents-ui.vercel.app/`)*
1. **Login Gate (20s):** Click **External Visitor (`visitor@gmail.com`)** to show the 403 `.umd.edu` domain error. Then sign in as **Alex Rivera (`alex.terp@terpmail.umd.edu`)**.
2. **Home Feed (25s):** Point out the time-aware greeting, featured *Maryland Day* hero, horizontal category pills, and responsive resize (desktop → mobile 390px 5-tab bottom nav).
3. **Discover & Search (25s):** Open **Discover**, type a search term, filter by **Free food** (note the live category count badge), and change the sort order.
4. **RSVP, QR Pass & Calendar Export (30s):** Click an event → show **Campus map** link → click **Confirm RSVP** → show the **Admit One** digital pass → open **My Calendar** and point out **Google Calendar** and **Apple / .ics** buttons.
5. **Groups & Profile Personalization (20s):** Open **Groups**, click a club to view its modal lineup, join/leave, then open **Profile** and toggle favorite categories (updating the **For you** feed).
6. **Admin Workflow (15s):** Sign out → sign in as **Jahnavi Sharma (`jahnavi5@umd.edu`)** → toggle **Admin** mode on Profile → open **Admin Dashboard** → approve or reject the pending *Terp AI & Human-Centered Lab* request using the custom modal.

## Slide 5: Architecture & Key Code Walkthrough — Part 1 (3:45 – 4:30)
* **Visual:** MVC folder diagram (`client/js/`):
  * **Model:** `api.js` (dual-mode fetch wrapper), `demoStore.js` (`fetch` + `async/await` from `seed.json` + `localStorage`), `format.js`
  * **View / Controls:** `icons.js`, `dropdown.js`, `modals.js`
  * **Controller:** `main.js` (state, History/Hash router, delegated listeners, 6 views)
* **Show on Screen:** `client/js/format.js` — `countEventsByCategory()` using `.reduce()` and `prioritizeForUser()` (transparent, student-controlled personalization).
* **Speaker Notes:** Explain how separating data, view helpers, and controller logic kept the app maintainable without a frontend framework, and how `reduce` powers the Discover pill counts.

## Slide 6: Key Code Walkthrough — Part 2 (4:30 – 5:00)
* **Show on Screen:** `client/js/api.js` + `client/js/demoStore.js`
  * Automatic detection between live Express/MongoDB backend (`localhost:3000` / Vercel) and standalone Live Server mode (`./data/seed.json` + `localStorage`).
  * `async`/`await` with `try`/`catch` error handling and loading skeletons.

## Slide 7: One Major Challenge & How I Solved It (5:00 – 5:35)
* **Challenge:** Making a full-stack app (Express API + Google OAuth + SPA routes) open cleanly in **VS Code Live Server** with zero 404 console errors and zero broken paths — *and* making every modal keyboard-accessible.
* **Solution:**
  1. Switched all assets to `./` relative paths, added a root `index.html` redirect, and created `resolveAssetUrl()`.
  2. Added automatic **hash routing (`#/discover`)** in standalone mode while keeping History API URLs on Vercel.
  3. Replaced native `window.confirm` / `window.prompt` with custom **focus-trapped** dialogs (`renderConfirmModal`, `renderPromptModal`) that restore focus on close.

## Slide 8: Accessibility & Social/Ethical Reflections (5:35 – 6:15)
* **Accessibility (WCAG 2.1 AA):** Skip link, `h1 → h2 → h3` order, descriptive `alt` text, `role="switch"`, `aria-live`, high-contrast `--red-text`, `:focus-visible`, `prefers-reduced-motion`, full keyboard support.
* **Ethics & Inclusion:**
  * *Class:* **Free food** pill & inclusive perk tags address food insecurity and cost barriers.
  * *Race/Culture:* Equal directory visibility (no paid boosts); diverse affinity groups represented.
  * *Gender/Privacy:* Zero demographic fields collected; `httpOnly` cookies; no trackers; *Sign out of all devices*.
  * *Bias:* Transparent rule-based **For you** ranking + required rejection-reason feedback in Admin.
  * *Gatekeeping:* `.umd.edu` protects campus spaces, with clear messaging (and public preview planned for Maryland Day).

## Slide 9: Testing, AI Disclosure & Credits (6:15 – 6:35)
* **Verified:** Prettier formatting, `node --check` on 26 JS files, `npm run build`, automated `demoStore`/`format` smoke tests, and Live Server static verification.
* **AI Acknowledgement (ACM Standard):** Disclosed in Section 11 of the Final Report (Figma Make for initial prototype; Google Antigravity for refactoring, standalone mode, accessibility, Prettier, and docs — all reviewed by me).
* **Credits:** Google Identity Services, Google Fonts, Google Calendar/Maps, Express/Mongoose/Helmet, Prettier, MDN/W3C WAI-ARIA.

## Slide 10: Thank You & Q&A (6:35 – 7:00)
* **GitHub:** `https://github.com/jahnavi5-umd/FinalProject-INST630`
* **Live Site:** `https://terpevents-ui.vercel.app/`
* *Questions?*
