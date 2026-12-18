# Job Tracker

A calm, Apple inspired web app for recording, managing and analysing every job application in one place. Your data lives in a Supabase cloud database, so anything you add on your laptop appears on your phone straight away, and the other way round. You can install it on your phone's home screen like a native app.

## Contents

1. [What it does](#what-it-does)
2. [Technology](#technology)
3. [Run it on your computer](#run-it-on-your-computer)
4. [Set up Supabase](#set-up-supabase)
5. [Put it on GitHub](#put-it-on-github)
6. [Deploy to Vercel](#deploy-to-vercel)
7. [Install it on your phone](#install-it-on-your-phone)
8. [How the statistics are calculated](#how-the-statistics-are-calculated)
9. [Security](#security)
10. [Project structure](#project-structure)
11. [Testing](#testing)
12. [Troubleshooting](#troubleshooting)

## What it does

**Dashboard.** Total applications, active applications, interviews, offers received, rejections and applications this month. Response rate, interview conversion, success rate and rejection rate, each with the counts behind it. A weekly activity chart, a status breakdown, upcoming interviews, follow ups due, recent applications and recently updated applications.

**Applications.** Add, view, edit and delete applications. Search by company or job title. Filter by status, arrangement and source. Sort by date applied, company name or last update. Switch between a table and cards on larger screens; phones always get cards. Change any status in one tap straight from the list. Deleting always asks for confirmation. Filters are kept in the address bar, so a filtered view survives a refresh.

**Status history.** Every status change is written to its own table by the database itself, so history can never be edited or lost. Each application shows a timeline of when it was added and every move after that.

**Analytics.** Status distribution, activity by week, month or year, application sources (with the interview rate for each source), interview conversion, offer conversion, employment arrangement and recruitment outcomes. Everything is calculated from your live Supabase records.

**Settings.** Account details, your name, light, dark or system theme, password change, export to a spreadsheet file (CSV) and sign out.

**Accounts.** Email and password sign up, sign in, sign out and password recovery by email. You stay signed in between visits.

**Live sync.** Changes made on another device appear within a second, without refreshing. The app also refreshes when you return to it or come back online.

## Technology

| Purpose | Tool |
| :--- | :--- |
| Interface | React 19 with Vite and TypeScript |
| Styling | Tailwind CSS 4 |
| Database, sign in and live sync | Supabase |
| Charts | Recharts |
| Icons | Lucide |
| Installable app support | vite-plugin-pwa (service worker and manifest) |
| Hosting | Vercel |

No other runtime libraries are used. Forms, validation, notifications and dialogs are built in, using the browser's native `<dialog>` and `<select>` elements for good keyboard and screen reader support.

## Run it on your computer

You need [Node.js](https://nodejs.org) version 20.19 or newer.

```bash
cd job-application-tracker
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Fill in `.env` (see the next section), then start the app:

```bash
npm run dev
```

Open http://localhost:5173. If `.env` is empty, the app shows a setup screen explaining what to add instead of crashing.

## Set up Supabase

### 1. Create a project

1. Sign in at [supabase.com](https://supabase.com) and click **New project**.
2. Choose a name and a strong database password, and pick the region closest to you (for South Africa, choose the nearest available region).
3. Wait for the project to finish setting up.

### 2. Create the database

1. In your project, open **SQL Editor** and click **New query**.
2. Open `supabase/schema.sql` from this project, copy everything, paste it in, and click **Run**.
3. You should see "Success. No rows returned".

This creates the `profiles`, `applications` and `application_status_history` tables, the triggers that record status history and keep timestamps correct, the Row Level Security policies, and turns on live sync for applications. The script is safe to run again.

### 3. Copy your keys into `.env`

1. Open **Project Settings**, then **API Keys**. Copy the **publishable key** (it starts with `sb_publishable_`). Older projects call this the **anon public** key; that works too.
2. Copy your **Project URL** (shown under **Project Settings**, **Data API**, or on the project's home page). It looks like `https://abcdefghijklmnop.supabase.co`.
3. Put them in `.env`:

```bash
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxx
```

Never use the **secret** or **service_role** key. The app checks for this and refuses to start if you do.

Restart `npm run dev` after changing `.env`.

### 4. Set the sign in addresses

Supabase only sends people back to addresses you approve. Open **Authentication**, then **URL Configuration**:

* **Site URL:** your live address once deployed, for example `https://job-tracker.vercel.app`. Use `http://localhost:5173` until then.
* **Redirect URLs:** add all of these:
  * `http://localhost:5173/**`
  * `https://your-app.vercel.app/**` (your real Vercel address)

Without this, confirmation and password reset emails will send you to the wrong place.

### 5. Email settings (optional)

By default, Supabase asks new users to confirm their email before signing in, and its built in email service only sends a small number of emails per hour. For a personal tracker you can either:

* keep confirmation on (most secure), and add your own email provider under **Authentication**, **Emails**, **SMTP Settings** if you hit the limit, or
* turn off **Confirm email** under **Authentication**, **Sign In / Providers**, **Email**, so new accounts can sign in immediately.

Password reset emails always need a working email service.

## Put it on GitHub

1. On GitHub, create a **new, empty** repository named `job-application-tracker`. Do not add a README, licence or .gitignore, so nothing on GitHub gets overwritten or conflicts.
2. In the project folder, run:

```bash
git init
git add .
git commit -m "Job Application Tracker: first version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/job-application-tracker.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. Your `.env` file is listed in `.gitignore`, so your keys are never uploaded.

## Deploy to Vercel

1. Sign in at [vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New**, then **Project**, and import `job-application-tracker`.
3. Vercel detects Vite automatically. Leave the build settings as they are (`npm run build`, output `dist`).
4. Open **Environment Variables** and add the same two values as your `.env`:
   * `VITE_SUPABASE_URL`
   * `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Click **Deploy**.
6. Copy your new address (for example `https://job-application-tracker.vercel.app`) and add it to Supabase as the **Site URL** and as a **Redirect URL** (step 4 above).

Every time you push to `main`, Vercel deploys the new version. `vercel.json` makes sure links such as `/applications/123` work when opened directly, and adds sensible security headers.

## Install it on your phone

**iPhone (Safari):** open your Vercel address, tap the **Share** button, then **Add to Home Screen**.

**Android (Chrome):** open your Vercel address, tap the **three dot menu**, then **Install app** (or **Add to Home screen**).

The installed app opens full screen without browser bars, follows your light or dark setting, and long pressing its icon on Android offers a **New application** shortcut. The app's screens are cached so it opens instantly; your data is always fetched live so every device shows the same thing.

## How the statistics are calculated

Every rate uses **all recorded applications** as the denominator, so each one answers "out of everything I applied for, how many...".

| Figure | Meaning |
| :--- | :--- |
| Active | Applied or Interviewing: no final decision yet |
| Interviews | Currently Interviewing |
| Offers received | Applications that reached Offer, including offers you later declined (marked Withdrawn) |
| Rejections | Currently Rejected |
| Response rate | The employer responded: invited you to interview, made an offer, or rejected you. Withdrawing before hearing back is not a response |
| Interview conversion | Reached the interview stage at any point, even if the application later closed |
| Success rate | Offers received out of all applications |
| Rejection rate | Rejected out of all applications |
| This month | Date applied falls in the current calendar month |

Milestones come from the status history table, so an application that was interviewed and then rejected still counts as having reached interview. If a status was set by mistake and then moved back (for example Offer back to Interviewing), the mistake is not counted. The dashboard always shows how many applications are still awaiting a response next to how many have a final outcome.

These rules live in `src/lib/stats.ts` and are covered by unit tests.

## Security

* **Row Level Security** is on for every table. Each user can only read, add, change or delete their own rows. Status history is read only for users; only a database trigger can write to it.
* **Ownership cannot be changed.** A trigger stops anyone moving an application to another user or changing its creation time.
* **Two locks.** Table permissions are also limited: visitors who are not signed in have no access at all.
* **Only the public key is used** in the browser. The app refuses to start with a secret key.
* **Input is checked twice:** in the form, and again by database rules (valid statuses, email format, web links that start with http or https, length limits).
* **Exported spreadsheets** escape text that looks like a formula, so a malicious company name cannot run anything in Excel.

`npm run test:db` proves these rules against a real Postgres engine, including attempts by one user to read, change, delete or take over another user's data.

## Project structure

```
job-application-tracker/
├── supabase/
│   ├── schema.sql                  Tables, triggers, security policies, live sync
│   └── tests/security.test.mjs     Proves the security policies work
├── public/                         App icons
├── src/
│   ├── App.tsx                     Routes and providers
│   ├── index.css                   Design tokens, light and dark themes
│   ├── types/                      Application, status and profile types
│   ├── lib/                        Logic with no user interface (tested)
│   │   ├── stats.ts                All statistics and chart data
│   │   ├── filters.ts              Search, filter and sort
│   │   ├── validation.ts           Form rules
│   │   ├── dates.ts                Time zone safe date handling
│   │   ├── config.ts, supabase.ts  Supabase connection and key checks
│   │   └── csv.ts, errors.ts, ...  Export and friendly error messages
│   ├── services/                   Every database query lives here
│   ├── providers/                  Sign in, data and sync, theme, notifications, dialogs
│   ├── hooks/                      Reusable hooks
│   ├── components/                 Interface pieces (ui, layout, charts, dashboard, applications)
│   └── pages/                      Dashboard, Applications, detail, Analytics, Settings, sign in pages
├── vercel.json                     Hosting rules and headers
└── .env.example                    Where your Supabase keys go
```

## Testing

```bash
npm run check       # everything below
npm run typecheck   # TypeScript
npm run lint        # code quality and accessibility rules
npm test            # 37 unit tests: statistics, filters, validation, dates, key safety
npm run test:db     # 19 database security tests
npm run build       # production build
```

During development the finished app was also tested in a real browser at phone (320 and 390 pixels wide), tablet and desktop sizes, in light and dark mode: signing in, adding, editing, filtering, changing status, deleting, keyboard navigation, empty states, error handling and the installable app setup.

## Troubleshooting

| Problem | Fix |
| :--- | :--- |
| Setup screen appears | `.env` is missing or empty. Fill it in and restart `npm run dev`. On Vercel, add the variables and redeploy. |
| "The database is not set up yet" | Run `supabase/schema.sql` in the Supabase SQL Editor. |
| Confirmation or reset link opens the wrong site | Check the Site URL and Redirect URLs in Supabase, step 4. |
| "Please confirm your email first" | Click the link in the confirmation email, or turn off Confirm email (step 5). |
| Reset link says it has expired | Links work once and expire after an hour. Request a new one. |
| Changes do not appear live on another device | Make sure the whole schema script ran (the last section turns on live sync). The app still refreshes whenever you switch back to it. |
| Old version showing after a deploy | Close and reopen the app; it updates itself in the background. |
