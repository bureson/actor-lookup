---
name: verify
description: Build, run, and drive Cast Finder locally to verify a change end-to-end
---

# Verifying Cast Finder changes

The frontend is dead without the `api/` functions (`searchMulti`, `searchCast`, `searchMovie`, `getCastForMovieId`, `getCastForTvId`, `getCreditsForPersonId`). Two ways to get a full app running:

1. `vercel dev --listen 3000 --yes` — works when the Vercel token is valid (it expires periodically; check before assuming).
2. **Stand-in server (reliable fallback):** `npm run build`, then run a small Node http server that serves `dist/` and proxies the six routes to TMDB with `MOVIEDB_API_KEY` from `.env.local`. Route → TMDB mapping (all GET, query params):
   - `/api/searchMulti?search=` → `/search/multi`
   - `/api/searchMovie?search=` → `/search/movie`
   - `/api/searchCast?search=` → `/search/person`
   - `/api/getCastForMovieId?movieId=` → `/movie/{id}/credits`
   - `/api/getCastForTvId?tvId=` → `/tv/{id}/aggregate_credits`
   - `/api/getCreditsForPersonId?personId=` → `/person/{id}/combined_credits`
   - `/api/getDetailsForPersonId?personId=` → `/person/{id}`
   Unknown paths fall back to `dist/index.html`.

## Driving it

Playwright works: `npm install playwright` into the scratchpad (npx alone can't be `require`d). Useful selectors:

- Search input: `.text-input`; dropdown results: `.dropdown-row` with `.row-label` text
- Selection chips: `.chip`, remove via `.chip-x`
- Results panel: `.panel`, headings `.panel .heading`, shared-match rows `.panel .row-card.match` (click to pivot), move suggestions `.row-card.clickable`
- Wait for "Best next moves" / "In both titles" heading text rather than sleeping — TMDB calls take a second or two

## Gotchas

- The results panel has a 0.85s-delayed entrance animation (`rail-in`) — a screenshot right after the first selection can catch it invisible even though the DOM is populated. Screenshot after a second interaction, or wait ~1.5s.
- PowerShell 5.1 `Invoke-RestMethod` and inline-JSON `curl.exe` both break against `vercel dev` (see memory: dev-environment-quirks); drive through the browser instead.
