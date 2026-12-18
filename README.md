# TerpLink Mobile (*TerpEvents*)

A responsive, mobile-first campus events web application for University of Maryland (`@umd.edu` / `@terpmail.umd.edu`) students, built for **INST 630: Programming Human-Centered Interfaces (Fall 2026)**.

* **GitHub Repository:** [FinalProject-INST630](https://github.com/jahnavi5-umd/FinalProject-INST630)
* **Published Site:** [TerpEvents](https://terpevents-ui.vercel.app/)
* **Final Project Report:** [INST_630_Final_Project_Report.md](./INST_630_Final_Project_Report.md)
* **Presentation Guide:** [INST_630_Final_Project_Presentation.md](./INST_630_Final_Project_Presentation.md)

---

## Features

* **Splash & UMD Campus Login (`#/login` or `/login`):** Animated TerpLink splash screen followed by strict `.umd.edu` / `.terpmail.umd.edu` authentication (Google Identity Services in full-stack/deployed mode; interactive simulated UMD account chooser in standalone Live Server mode).
* **Home Feed (`/`):** Time-aware greeting, featured hero spotlight, search bar, category filter pills, sort dropdown, and a personalized **For you** feed prioritized by the student's favorite categories and followed organizations.
* **Discover Directory (`/discover`):** Full-catalog keyword search, 10 category filter pills with live event counts, category/sort dropdowns, and quick event creation.
* **Event Details & One-Tap RSVP:** Accessible bottom-sheet modal with description, host organization, live attendee/capacity counts, Google Maps campus directions link, 1-tap RSVP, deterministic **Admit One** digital QR pass, Google Calendar deep link, and `.ics` download (with 1-hour reminder).
* **My Calendar (`/calendar`):** Organized **Going** (RSVP'd) and **Saved** (bookmarked) tabs with pass viewing, calendar export, and RSVP cancellation.
* **Organizations Hub (`/groups`):** Searchable directory with category/sort filters, Join/Leave toggle, organization profile modal with upcoming lineup, and **My Groups & Events** tab for creating, editing, and deleting student groups and events.
* **Profile & Settings (`/profile`):** Verified UMD badge, live Going/Saved/Groups counters, favorite category pills (persisted in `localStorage` and powering the **For you** feed), notification switches (`role="switch"`), Admin view toggle (for admin accounts), demo data reset (in standalone mode), and Sign out / Sign out of all devices.
* **Admin Dashboard (`/admin`):** Moderation portal for `jahnavi5@umd.edu` to approve or reject pending student group requests (with a custom rejection-reason modal), manage all organizations and events, and feature a hero banner event.

---

## How to Run

### Option 1: VS Code Live Server (Recommended for Grading — Zero Setup)

1. Open this project folder (or `client/`) in VS Code.
2. Right-click `index.html` (or `client/index.html`) and choose **Open with Live Server**.
3. The app automatically detects standalone static mode, loads sample campus data from `client/data/seed.json` via `fetch` + `async/await`, and persists your RSVPs, bookmarks, groups, events, and preferences in `localStorage` with **no backend setup and zero console errors**.
4. Use one of the quick demo accounts on the login screen:
   * **Student:** `alex.terp@terpmail.umd.edu`
   * **Admin:** `jahnavi5@umd.edu` (enable **Admin** view mode on `/profile` to open the Admin Dashboard)
   * **Blocked Visitor:** `visitor@gmail.com` (demonstrates the `.umd.edu` domain restriction)
   * Or enter any custom `@umd.edu` / `@terpmail.umd.edu` email address.
5. To restore default sample data at any time, open **Profile → Reset sample demo data**.

> **Tip:** You can also force demo mode on any host by adding `?mode=demo` to the URL.

### Option 2: Full-Stack Local Mode (Express + MongoDB)

```bash
# 1. Install dependencies for root, client, and server
npm run install:all

# 2. (Optional) Configure server/.env (see server/.env.example)
#    - GOOGLE_CLIENT_ID for live Google Identity Services sign-in
#    - MONGODB_URI (optional; defaults to automatic in-memory MongoDB)

# 3. Start both the Express API (:5000) and static dev client (:3000)
npm run dev
```

Then open `http://localhost:3000`. The client dev server proxies `/api/*` to `http://localhost:5000/api`.

### Option 3: Live Published Site

Visit [https://terpevents-ui.vercel.app/](https://terpevents-ui.vercel.app/) and sign in with a valid `@umd.edu` or `@terpmail.umd.edu` Google account.

---

## Project Structure & MVC Organization

```text
FinalProject/
├── index.html                                 # Root redirect to ./client/index.html (for Live Server)
├── package.json                               # Root scripts (dev, build, start, seed, format)
├── .prettierrc / .prettierignore              # Prettier formatting configuration
├── README.md                                  # Project overview and run instructions
├── Final Project Proposal.txt                 # Original approved project proposal
├── INST_630_Final_Project_Checkpoint_Report.md
├── INST_630_Final_Project_Report.md           # Final report (includes C1 ethics & ACM AI disclosure)
├── INST_630_Final_Project_Presentation.md     # Presentation slide deck & speaker script
├── screenshots/                               # Captured application screenshots
├── client/                                    # Frontend (HTML5, CSS3, Vanilla ES6 Modules)
│   ├── index.html                             # Main entry page (relative asset paths)
│   ├── favicon.svg / manifest.webmanifest     # App icon and PWA manifest
│   ├── build.js / dev-server.js / vercel.json # Static build, local /api proxy, Vercel config
│   ├── css/
│   │   ├── reset.css                          # Modern CSS preflight reset
│   │   ├── index.css                          # Core design tokens, layout, responsive breakpoints
│   │   └── app.css                            # Views, modals, dropdowns, accessibility utilities
│   ├── data/
│   │   └── seed.json                          # Sample UMD orgs & events for standalone Live Server mode
│   ├── images/                                # Local event imagery (4 JPG assets)
│   └── js/
│       ├── api.js                             # [Model] Fetch wrapper & standalone/API mode detector
│       ├── demoStore.js                       # [Model] Standalone JSON seed + localStorage store
│       ├── format.js                          # [Model/Util] Dates, filters, sort, reduce counts, ICS/GCal
│       ├── icons.js                           # [View] Inline SVG icon helpers (aria-hidden)
│       ├── dropdown.js                        # [View/Control] Viewport-aware accessible dropdown
│       ├── modals.js                          # [View/Control] Focus-trapped dialogs (RSVP, Org, CRUD, Confirm/Prompt)
│       └── main.js                            # [Controller/View] State, router, shell, and 6 page views
└── server/                                    # Optional Express + MongoDB REST API
    ├── .env.example
    ├── vercel.json
    └── src/                                   # app.js, config.js, db.js, middleware/, models/, routes/, seed/
```

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Runs Express API (`:5000`) and client dev server (`:3000`) concurrently |
| `npm run build` | Copies `client/` assets (including `data/`) into `client/dist/` |
| `npm run format` | Formats JS, CSS, HTML, and JSON files with Prettier |
| `npm run format:check` | Checks Prettier formatting across the project |
| `npm run seed` | Resets and re-seeds the MongoDB database in `server/` |
