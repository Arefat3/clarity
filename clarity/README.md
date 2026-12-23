# Clarity | A quiet study workspace

Start a timed task, capture distracting thoughts, then review completed study time. The app keeps the current session alive as you move between Focus, Notes, Breathe, Progress and Analytics.

## Run the demo

Use Node.js 24 and npm. From this folder, run

```sh
npm ci
npm run dev
```

Open the localhost link Vite prints. For a production check use `npm run build` followed by `npm run preview`. Use localhost or HTTPS for browser UUID support.

With both environment settings absent, the app stores saved notes and finished session records in this browser under `clarity-demo-v1`. Anyone sharing that browser profile can see those records. Use sample data. Clear demo data resets this local copy. A different origin, including a different port, has separate storage.

## Enable accounts and Postgres

1. For a **fresh** project, run `supabase/schema.sql`, then `supabase/tasks.sql`, then `supabase/journal.sql` once each in the SQL editor. For a current Analytics installation with tasks and custom durations, run **only** `supabase/journal.sql` once if the journal table is absent. If the first journal already exists without journal_habits, run only the section starting at `-- Custom habits` in journal.sql. On the original advanced schema, first add `tasks.sql` if missing and use `durations.sql` only to upgrade old timer constraints. Check unfamiliar schemas before migrating.
2. Copy `.env.example` to `.env.local` alongside package.json. Set `VITE_SUPABASE_URL` to the project URL and `VITE_SUPABASE_PUBLISHABLE_KEY` to its publishable key. Vite exposes these values to the browser. Never put a secret or service role key here. Keep local settings out of Git.
3. Restart Vite. Rebuild after environment changes if using preview or deploying. Verify the sign-in screen appears. Local demo data stays separate.
4. Test email and password sign-up, confirmation if required, sign-in and sign-out. Check the project's redirect URL and email delivery settings. Prepare two confirmed test users ahead of the presentation if email delivery is limited.
5. As A, save and edit a note, end a focus block, reload, then sign out. As B, confirm A's data is absent. Add a B note and switch back. Verify A can still see and delete their own note. Run one full timer and confirm it appears once after reload. Check the database rows have the correct owners. Save different journal entries on the same date with both accounts, reload, edit one and delete the other. Confirm neither account can see or change the other entry.
6. Test a failed save by going offline after loading. Reconnect and retry before reloading. Verify exactly one record exists.

See Supabase's [keys](https://supabase.com/docs/guides/getting-started/api-keys), [row security](https://supabase.com/docs/guides/database/postgres/row-level-security) and [email delivery](https://supabase.com/docs/guides/auth/auth-smtp) guides.

## Study workflow

- In Notes, select Study tasks. Give a task a name, subject and target of 1 to 99 sessions. Choose Use in Focus to link a timer. Editing the title on Focus turns it into a one-time session. After a break the task stays selected. Finish for today clears the selection.
- Only confirmed, completed sessions advance a goal. A task can span multiple Pomodoro cycles. Removing it preserves the session titles and Progress history. The cloud view counts all completed rows for that task using the signed-in user's permissions. Local demo mode derives counts from browser history.
- The notebook groups by subject. Choose an existing subject or type a new one. Quick thoughts use the linked task's subject. Search filters the current tab by text or subject. Unsent drafts survive a refresh in the same tab.
- Timer suggestions use a simple rule. After two early endings try one shorter preset. After three completions at the same duration try one longer preset. Cycle rounds are excluded. A suggestion never changes the timer on its own.
- During a session select Enter focus mode. Navigation hides, and the app requests browser fullscreen. Leaving the mode or ending early requires confirmation inside Clarity. If the browser refuses fullscreen, the quiet layout still works. Escape may exit browser fullscreen independently. Switching apps is always possible.
- For the real account check, create Study math with a five-session goal. End early once, then finish a timer. Verify 1/5 after reload, confirm a quick thought is grouped under the subject, and check a second user cannot see it.

## Behavior and limits

- Timer offers four presets and any whole number of minutes from 1 to 180. Pomodoro defaults to 25 minutes of focus, 5 minutes of rest and a 20-minute long break after round four. Focus can be 1–180 minutes, short breaks 1–30 and long breaks up to 60, longer than short breaks. Modes remember separate durations in the current tab. Entering the break after completion advances the round. Ending early earns no round. No automatic next start.
- Only finished blocks contribute completed minutes. Early endings count toward attempts. Progress groups records by local end date, displays seven days and lists 12 recent sessions. Cloud loading reads the newest 500 rows per table except journal entries and habits, which load in batches of 500. There is no live sync across tabs.
- The current page, countdown, round, timer settings and unsent drafts are kept in session storage for each tab and account, so a refresh restores them. A running timer keeps counting during the refresh. If it ends while the page is closed, it is recorded at its original end time. Refreshing a summary saves again with the same ID, which prevents duplicates. Signing out or clearing data removes this state, and a new tab starts fresh. Focus mode and sound stop on refresh.
- If a save fails, retry with the same ID. If the connection stays down, choose **Continue without retrying** on Focus and confirm to unlock the break and finish buttons. This ends retries for that block unless its summary is refreshed. A lost reply may mean the server already saved it. Reload after reconnecting to check Progress. Sound stops when the running screen unmounts.
- The browser supplies timing data. This is a personal study tool, with no verification of attention or protection against clock changes.

## Journal and daily goals

In Notes → Journal, write freely or add your own habits. Suggestions are optional. The list saves immediately. Manage lets you rename, archive or restore habits. Entries keep their original labels and notes. Save one entry per local date. Tap a day to review it within the displayed week. A dot marks a saved entry. Done counts as a logged day without a rating. If you chose Helped twice and No change once, the display reads 2/3. Unrated days are excluded. These are personal impressions. They cannot establish what caused a change in study time.

Saved entries use the demo browser profile or the account's journal_entries and journal_habits tables. Anyone sharing the demo profile can read them. A missing table disables Journal alone. Unsaved entries survive a refresh in the same tab, and Journal reopens on an unsaved day. Progress stores your daily target in this browser per user, starting at 30 minutes. Choose a day to inspect its sessions. Analytics switches between minutes and blocks.

## Analytics

Choose 7 days, 4 weeks or 12 weeks. Each range ends today. Weekly bars represent consecutive seven-day windows. Select a bar to read its dates, duration and count. The comparison uses the preceding window of equal length. A day is active when at least one block was completed. Average duration and the Timer vs. Pomodoro split use completed blocks. Completion rate includes early endings in the denominator.

Analytics uses the same loaded history as Progress. At the cloud limit of 500 sessions, older totals can be incomplete and comparisons are hidden.

## Run all automated checks

Use Node 24. From the app folder with package.json, install the app and test dependencies once.

```sh
npm ci
npm ci --prefix tests
npx --prefix tests playwright install chromium
```

Close any previews using ports 4173 and 4183. Then run

```sh
npm run verify
```

If the Chromium download fails, use an installed Chrome instead. In PowerShell run `$env:CLARITY_CHROMIUM='C:\Program Files\Google\Chrome\Application\chrome.exe'` before the verification command.

The runner uses temporary builds. It overrides both Supabase settings for the test process, leaves .env.local and dist untouched, and stops each preview after the checks.

- PGlite checks SQL constraints, account separation with simulated users, and the upgrade from the original schema.
- Playwright intercepts mock account requests and checks sign-in, retries, a lost response, a sustained failure, and sign-out.
- The journal test covers editing, weekly ratings, deletion, breathing cues, reduced motion, goal settings and analytics controls. A separate Playwright run checks the browser demo, notes, focus cycles, progress and breathing with a simulated clock. It also checks Analytics over 24 weeks of sample history and custom Pomodoro rounds with completed breaks.
- The recovery test refreshes during sessions, breaks and unfinished drafts, then checks for duplicate records and confirms that clearing data removes the saved state.

These tests work without a hosted project. Complete the two-account checks above with real test accounts before claiming live verification.

## Breathing guide references

These are short practice timers, with labels for when a student might want to use them. They do not measure attention, treat sleep disorders or guarantee specific results. Keep a comfortable pace. Stop if uncomfortable.

- Relax uses gentle five-count breathing in both directions, adapted from the [NHS breathing exercise](https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/).
- Focus uses four equal phases of box breathing, based on [Cleveland Clinic's guide](https://health.clevelandclinic.org/box-breathing-benefits). Rest is the pause after breathing out. Choose Relax or Bedtime to avoid holds.
- Bedtime is a quiet wind-down using a four-second inhale and six-second exhale from the [University of Pittsburgh resource](https://www.starcenter.pitt.edu/sites/default/files/goodyear-handout-self-care_and_mindfulness_techniques_0.pdf#page=2).
- Belly and Slow adapt [American Lung Association breathing exercises](https://www.lung.org/lung-health-diseases/wellness/breathing-exercises). The preset timings are design choices. Stop and breathe normally if dizzy or uncomfortable, as advised by [Cambridge University Hospitals](https://www.cuh.nhs.uk/patient-information/breathing-exercises/).
- Count follows [Hampshire College’s mindfulness guide](https://www.hampshire.edu/sites/default/files/studentlife/files/How%20to%20Practice%20Mindfulness.pdf). This self-paced option has no timed inhale or exhale.

Each guide has its own deadline and stops when leaving Breathe. The SVG illustration stays still when reduced motion is enabled. The phase text remains available throughout.
