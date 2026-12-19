# BUILD_LOG.md

## Day 1 — 2026-12-16
**Hours worked:** 5
**Shipped today:** Shared engine fixes and the reports and leads API. Recomputed report totals on the server, a public payload that excludes email, company, and role, and a lead route with validation. Typecheck and CI were fixed for Linux: literal task and quality types, a corrected report type import, and a retriggered CI run that went green.
**Learned:** Zod schemas can serve as the single validation source for the API and the form. Windows ignores filename casing, but Linux CI does not, so `publicReport.js` had to be committed to Git, not just saved on disk. CI checks out the repo, so anything untracked fails there even when it works locally.
**Stuck on:** Editor files that saved empty, so I created files from the terminal instead. A TypeScript import that used a function as a type, fixed with `typeof`. A Linux-only failure where the file existed locally but had never been committed.
**Tomorrow:** Start the React client and the intake box.

**Assumptions:** The server recomputes all totals, so client-supplied numbers are ignored. Email is asked for only after results are shown.

## Day 2 — 2026-12-18
**Hours worked:** 4.5
**Shipped today:** React client with Vite, Tailwind, and an API proxy to Express. Workload form with persisted state in localStorage and live results from the shared engine. Plain-English intake box that fills the form, with a fallback message when the AI call fails. The manual form keeps working with the AI off.
**Learned:** The Vite proxy lets the browser call the API on the same origin during development. React packages must be installed in the client workspace, or Vite fails on dependency scan. TypeScript checkJs needs a cast when a form's select value feeds a typed union.
**Stuck on:** Client files that wouldn't save from the editor, and a `No workspaces found` error because the client `package.json` didn't exist yet. The intake box didn't appear until `Home.jsx` was replaced as a whole file. An `implicit any` error in a `flatMap` callback.
**Tomorrow:** Save-and-share flow, then the Open Graph image and share-page tags.

**Assumptions:** Without a valid Anthropic key, the intake returns the fallback message, which is the intended behaviour.

## Day 3 — 2026-12-19
**Hours worked:** 4
**Shipped today:** Save-and-share flow. The "Save and get a shareable link" button posts the workload to the server and shows a report link. The optional email form appears only after results are shown. A shared report page renders the public payload.
**Learned:** A failed API call can show "Unexpected response" even when the cause is a stopped server or a proxy error. Showing the HTTP status in the message makes the cause visible. Wrapping `fetch` in a try/catch keeps the UI from breaking when the server is down.
**Stuck on:** "Unexpected response" on both buttons, which turned out to be the API not running, not a code fault. Starting `npm run -w server` without the script name, which only lists scripts and starts nothing.
**Tomorrow:** Open Graph image and share-page tags, then deployment to Render.

**Status:** The save and share flow is committed. The shared page and email capture still need a final manual check on the live app.