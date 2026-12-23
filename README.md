# Clarity

A study workspace for students. Plan a task, start a timer, capture thoughts without interrupting the session and review your study history.

**[Open the live app](https://clarity-d9tv.vercel.app)** · Sign in with a Clarity account, or run the demo locally without one.

## Run locally

From the repository root, use Node.js 24 and npm.

```sh
cd clarity
npm ci
npm run dev
```

Open the local URL printed by Vite. The default demo stores saved data in the current browser profile. Use sample data on shared devices. For hosted accounts, see the [Supabase setup and migration guide](clarity/README.md#enable-accounts-and-postgres).

## Try a complete session

1. In **Notes → Study tasks**, add “Study math” under Mathematics with a goal of five sessions.
2. Choose **Use in Focus**. Set the timer to one minute, or choose Pomodoro for four rounds with a longer fourth break.
3. Save a quick thought while the timer runs. On completion, check that the task reads 1/5 and that the note appears under Mathematics.
4. Review the session in **Progress**. In **Analytics**, compare focus time across 7 days, 4 weeks or 12 weeks.
5. Open **Breathe** for a guided break. Returning to Focus preserves the study clock.
6. Under **Notes → Journal**, record a habit you tried and review the past seven days. Existing Analytics installations need the [journal migration](clarity/supabase/journal.sql) once for account storage.

Ending a session early affects the completion rate. Only completed sessions add study minutes and advance task goals. Refreshing the page keeps the active timer and unsaved drafts.

## How it works

| Area | Implementation |
| --- | --- |
| UI | React, JSX, Tailwind CSS and Vite |
| Session state | [Workspace](clarity/src/App.jsx) owns the [session](clarity/src/hooks/useFocusSession.js) and a [deadline-based timer](clarity/src/hooks/useFocusTimer.js) |
| Refresh recovery | [Tab storage](clarity/src/hooks/useStoredState.js) restores the timer, current page and drafts for each account |
| Storage | [Storage adapter](clarity/src/storage.js) uses localStorage for the demo or Supabase Auth and PostgreSQL with row-level security |
| Study history | [Records](clarity/src/hooks/useRecords.js) reuses the session ID when retrying a save |
| Analytics | [Local calendar windows](clarity/src/screens/Analytics.jsx) compare completed minutes with the preceding period |
| Ambient sound | [Web Audio](clarity/src/components/Sound.jsx) generates filtered noise in the browser |

## Verify the build

Run these commands inside the inner `clarity` folder after installing the app dependencies.

```sh
npm ci --prefix tests
npx --prefix tests playwright install chromium
npm run verify
npm run build
```

The [checks](.github/workflows/checks.yml) include browser tests with simulated time, mocked sign-in and storage failures, and database tests using PGlite. They do not contact a live Supabase project. Follow the [two-account checks](clarity/README.md#enable-accounts-and-postgres) to validate hosted authentication and data separation.

## Deployment

The live app runs on Vercel and redeploys when `main` changes. Accounts and saved records use Supabase.

For a static host, use `clarity` as the project root, `npm ci && npm run build` as the build command and `dist` as the output directory. Serve at the site's root over HTTPS. Set the project URL and publishable key in the host's build settings for cloud mode, then rebuild. Configure the deployed sign-in redirect in Supabase. Keep passwords, secret keys and local environment files out of Git.

See the [app guide](clarity/README.md) for browser limitations, database upgrades and exercise references.
