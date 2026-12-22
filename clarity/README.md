# Clarity | A quiet study workspace

Start a timed task, capture distracting thoughts, then review completed study time. The app keeps the current session alive as you move between Focus, Notes, Breathe and Progress.

## Run the demo

Use Node.js 24 and npm. In the extracted folder containing this README and package.json, run

```sh
npm ci
npm run dev
```

Open the localhost link Vite prints. For a production check use `npm run build` followed by `npm run preview`. Use localhost or HTTPS for browser UUID support.

With both environment settings absent, the app stores saved notes and finished session records in this browser under `clarity-demo-v1`. Anyone sharing that browser profile can see those records. Use sample data. Clear demo data resets this local copy. A different origin, including a different port, has separate storage.

## Enable accounts and Postgres

1. In a **fresh** Supabase project, run the entire `supabase/schema.sql` once in the SQL editor. It creates two tables, indexes, constraints, grants and ownership policies. If tables already exist, stop and compare schemas before migrating.
2. Copy `.env.example` to `.env.local` alongside package.json. Set `VITE_SUPABASE_URL` to the project URL and `VITE_SUPABASE_PUBLISHABLE_KEY` to its publishable key. Vite exposes these values to the browser. Never put a secret or service role key here. Keep local settings out of Git.
3. Restart Vite. Rebuild after environment changes if using preview or deploying. Verify the sign-in screen appears. Local demo data stays separate.
4. Test email and password sign-up, confirmation if required, sign-in and sign-out. Check the project's redirect URL and email delivery settings. Prepare two confirmed test users ahead of the presentation if email delivery is limited.
5. As A, save and edit a note, end a focus block, reload, then sign out. As B, confirm A's data is absent. Add a B note and switch back. Verify A can still see and delete their own note. Run one full timer and confirm it appears once after reload. Check the database rows have the correct owners.
6. Test a failed save by going offline after loading. Reconnect and retry before reloading. Verify exactly one record exists.

See Supabase's [keys](https://supabase.com/docs/guides/getting-started/api-keys), [row security](https://supabase.com/docs/guides/database/postgres/row-level-security) and [email delivery](https://supabase.com/docs/guides/auth/auth-smtp) guides.

## Behavior and limits

- Standard blocks offer 15, 25, 45 and 60 minutes. Cycles use 25-minute blocks with 5-minute breaks and a 20-minute break after round four. Entering the break after completion advances the round. Ending early earns no round. No automatic next start.
- Only finished blocks contribute completed minutes. Early endings count toward attempts. Progress groups records by local end date, displays seven days and lists 12 recent sessions. Cloud loading reads the newest 500 rows per table. There is no live sync across tabs.
- Saved records survive reload. Drafts, pending writes, the current countdown and round position live in memory. Reload or sign-out loses them. A failed block save needs a retry. Sound stops when the running screen unmounts.
- The browser supplies timing data. This is a personal study tool, with no verification of attention or protection against clock changes.

## Optional tests

Use a clean demo build without cloud settings. From the app folder run

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

In a second terminal from the app folder run

```sh
cd tests
npm ci
npx playwright install chromium
npm test
npm run policies
```

If the Chromium download fails, use an installed Chrome instead. In PowerShell run `$env:CLARITY_CHROMIUM='C:\Program Files\Google\Chrome\Application\chrome.exe'` before `npm test`.

Playwright exercises the UI with a simulated clock. PGlite tests the schema in a temporary database with simulated identities. Neither check requires a real account.

For a mocked sign-in and retry test, stop the preview. In Windows PowerShell in the app folder, use a fresh terminal with no live settings and run

```powershell
$env:VITE_SUPABASE_URL='https://example.supabase.co'
$env:VITE_SUPABASE_PUBLISHABLE_KEY='sb_publishable_mock'
npm run build
npm run preview -- --host 127.0.0.1 --port 4183 --strictPort
```

Run `npm run mock` from tests in a separate terminal. Close the mock terminal and rebuild from a fresh shell before using the app again. This test intercepts requests and never validates a hosted database.
