# MTG Vault

Magic: The Gathering card search and browsing app.

## Stack & Run

React + Vite + React Router + Axios — no backend, all data from Scryfall API (no auth needed).

```bash
npm run dev   # http://localhost:5173
npm run build
```

## Scryfall API

- Base URL: `https://api.scryfall.com`
- All calls go through `src/api/scryfall.js`
- Respect rate limits: 50–100ms between requests (Scryfall guideline)
- No API key required

## Key Files

```
src/api/scryfall.js          — searchCards, getCardByName, getCardPrints
src/pages/Home.jsx           — search + filter panel + card list + modal control
src/pages/CardPage.jsx       — single card detail, flip support, Cardmarket prices, Similar Cards
src/components/CardItem.jsx  — card row (fixed 267px height), flip button overlaid on image
src/components/CardModal.jsx — grid of alternative art prints
src/components/FilterPanel.jsx — color/type/rarity filters, locked to baseCards not filtered results
src/components/ManaCost.jsx  — renders mana symbols as SVG from Scryfall
src/index.css                — all styles, CSS custom properties for day/night theming
```

## Design System

- **Fonts:** Knewave (title + section headers), Nunito (everything else)
- **Colors:** bg `#c4b09a`, card container `#f2ede5`, text/accent `#b8956a`
- **Theming:** day/night via `data-theme` on `<body>`, CSS custom properties, persisted to localStorage

## Features Already Built

- Card search + Load More pagination (appends, keeps scroll)
- Filters: color (exact match `c=`), type, rarity — Clear button resets all
- Card flip for double-faced cards
- CardModal: all alternative art prints with ghost placeholders for grid alignment
- CardPage: blurred background, Cardmarket EUR prices, Similar Cards (oracle text → fallback type+color)
- Loading skeletons (4 placeholders)
- No-results state with icon
- Random Card button
- Set icon (SVG from Scryfall, cached per set code)
- Day/night mode toggle (☽ icon rotated 135°)
- Responsive (media queries at 768px and 480px)

## Pending Features

- **Claude AI Synergy panel** — biggest portfolio feature. Plan: Express.js backend + Anthropic SDK + `SynergyPanel` component in CardPage. Was implemented once and rolled back. Full plan exists, ready to re-implement.
- **Favorites / collection** — save cards to localStorage

## Code Style

- User pastes code themselves — provide code blocks, don't use Write/Edit on source files
- Comments written in Portuguese
