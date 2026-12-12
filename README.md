# Grove 🌿

Simple lists for everyday life, kept on your device — with a **Find online** button on every item.

Shopping, packing and to-do lists without an account. Write "good running shoes" on a list, tap Find online, and a web search opens in a new tab. Nothing is searched until you tap it.

## What works (scope now)

- Make, rename and delete lists. Add, tick, remove items. Clear done items.
- Search every list at once — add, tick off and find an item in under two seconds.
- **Find online:** one quiet icon button per item (44 px, labelled) opens a web search for that item in a new tab. Only when tapped.
- Light and dark mode. Works offline. Installs to the home screen (PWA).
- Undo for anything removed.

## Promises (never break these)

1. Nothing leaves the device unless the person asks. Find online fires only on a tap; the app never searches on its own.
2. Nothing is deleted without Undo or a question first.
3. If the browser can't save, say so plainly; never pretend.

## Not now

Accounts, sharing, sync between devices, reminders, ads. No server, no API keys. Later ideas: sharing a list by link, reminders, sync, AI answers.

## The design

The reference is a sunlit desk with a plant: linen backgrounds, moss-green buttons, soft rounded cards, calm spacing.

- **Style:** `nature` (Earthy Calm) from the Ghost App Kit — the closest of the 12 kit styles to that photo. Linen page (`#F4F1EA`), moss primary (`#3F6B4E`), clay accent for small marks only, Inter for text, Fraunces for headings, corners 10 / 14 / 20 px, soft shadow. A full dark mode comes with it.
- The photo's frosted glass and 3D float are a mockup effect, not the app: cards are solid surfaces from the tokens, one main button per screen, everything readable at 4.5:1.
- Layout: greeting header, list cards like the photo's widgets (Today's Plan → your lists, progress bar → done items), one primary **Add an item** button, quiet icon buttons for everything else.
- All colours, fonts and corners come from `src/styles/tokens.css` (written by `npm run pick -- --style nature`). No hex codes in components.
- A small leaf mascot in token colours on empty screens (SVG, under 3 KB).
- Checked at 390 px (phone), 820 px (tablet) and 1280 px (desktop), light and dark, before anything is called done.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

Open the address it prints. Tests and build:

```bash
npm test
npm run build
```

## How it's built

React + TypeScript + Vite, on the Ghost App Kit. Rules for every change are in `AGENTS.md`:

- Tests first; logic lives in `src/lib/` as plain functions with tests. The Find-online link builder gets its own tests: odd characters, empty items, long items.
- One change does one thing, under 400 lines.
- Design from tokens only; the style is chosen with `npm run pick`, never hand-edited.
- Read `PRODUCT.md` and `DESIGN.md` before every change.

## Build order

1. Style + brief: `npm run pick -- --style nature`, update `PRODUCT.md` with the Find-online scope line.
2. `src/lib/search.ts` + tests: build the search link for an item (test first, see it fail, then pass).
3. Find online button on each item row.
4. Lists, items, search, undo, empty states, dark mode, PWA.
5. Leaf mascot + polish, then the full check at 390 / 820 / 1280 px, light and dark.

## License

MIT — see LICENSE.

---
<img src="https://ghostchat.tech/icons/ghost-code-dev.png" width="20" height="20" alt="" align="top"> Built by [Ghost Code Dev](https://ghostchat.tech)
