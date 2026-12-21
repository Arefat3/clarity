# 🌿 Clarity

A calm web app that helps students focus: a focus timer, quick notes, breathing
exercises and (later) ambient sounds.

## Run it on your computer

You need [Node.js](https://nodejs.org) (the LTS version) installed once.

```bash
npm install     # first time only: downloads React, Vite and Tailwind
npm run dev     # starts the app, then open the link it prints (http://localhost:5173)
```

Save any file and the browser updates by itself. Stop the app with `Ctrl + C`.

## Where things live

```
clarity/
├── index.html            the one HTML page (React fills it in)
├── package.json          project name + the list of tools it uses
├── vite.config.js        settings for Vite (React + Tailwind plugins)
└── src/
    ├── main.jsx          starts React (rarely touched)
    ├── index.css         turns on Tailwind
    ├── App.jsx           remembers which screen is showing
    ├── components/       pieces used on every screen
    │   ├── Header.jsx    app name + navigation buttons
    │   └── Footer.jsx
    └── screens/          one file per screen
        ├── Home.jsx      welcome screen          (Partner B)
        ├── Timer.jsx     focus timer, Feature 1  (Partner A)
        ├── Notes.jsx     notes, Feature 2        (Partner B)
        └── Breathe.jsx   Feature 3, coming soon
```

Search the code for `TODO` to find the next jobs. Each partner mostly works in
their own files, so you won't trip over each other in Git.
