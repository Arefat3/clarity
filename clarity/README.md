# Clarity

A study timer, quick notes and a breathing screen for the CS412 project.

## Run locally

Use a Node.js version supported by the locked Vite packages and npm. Run these commands from the repository root.

```sh
cd clarity
npm ci
npm run dev
```

Open the local URL that Vite prints. Run `npm run build` to produce the production bundle and `npm run preview` to inspect it. This snapshot has no lint or test script.

## Where the behavior lives

- `src/App.jsx` selects Focus, Notes or Breathe and keeps the session and notes mounted across screen switches.
- `src/hooks/useFocusTimer.js` derives time left from a deadline and the current clock. Pausing stores the remaining duration.
- `src/hooks/useFocusSession.js` manages the task, duration, quick draft, completion and five-minute break.
- `src/screens/Focus.jsx` displays setup, running, completion and break views.
- `src/screens/Notes.jsx` uses the note list and draft from App.
- `src/screens/Breathe.jsx` uses its own one-minute clock. You can stop it or return to Focus at any time.
- `src/components/Header.jsx`, `src/index.css` and `src/assets/clarity-lake.jpg` provide navigation, styling and artwork.

## What is saved

The current build keeps notes, drafts and the running timer in memory. Refreshing or closing the page clears them. There are no accounts, database writes, cloud sync or ambient audio in this build.

## Quick checks

1. Start a 25-minute block, type a quick thought and open Notes. Type an independent note draft. Return to Focus and check the timer and original thought.
2. Save the thought, go back to Notes and confirm one entry and the separate draft. End the block early. The summary should distinguish this from natural completion.
3. Start a break. Switch screens and come back. Skipping the break should restore the current task.
4. At a narrow phone width, check the four minute choices and paste a long URL in Notes. Text should wrap without clipping.
