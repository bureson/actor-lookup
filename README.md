<div align="center">

# 🎬 Cast Finder

**Pick movies, TV shows or actors and see who and what they share.**<br>
Two titles give you the actors in both. Two actors give you everything they made together.

![Vue 3](https://img.shields.io/badge/Vue-3-42B883)
![Vue CLI 5](https://img.shields.io/badge/Vue%20CLI-5-35495E)
![API: Vercel Functions](https://img.shields.io/badge/API-Vercel%20Functions-000000)
![Data: TMDB](https://img.shields.io/badge/data-TMDB-01B4E4)

[What it does](#-what-it-does) · [How it fits together](#-how-it-fits-together) · [Theme](#-theme) · [Scripts](#-scripts) · [Setup](#-setup) · [Behind the scenes](#-behind-the-scenes) · [Deploy](#-deploy)

<br>

<img src="docs/screenshot.png" alt="Interstellar in the centre of a ring of its cast, with a side panel suggesting titles to add next and a shelf of similar movies" width="900">

</div>

---

## 🎞️ What it does

The first thing you pick decides the direction. Pick a title and the app looks for **shared actors**; pick an actor and it looks for **shared movies and shows**.

| You have picked | The chart shows | The side panel shows |
|---|---|---|
| **Nothing** | An empty web around the search bar | Three ready-made examples to try |
| **One title or actor** | It in the centre, ringed by up to 12 of its cast or credits | **Best next moves**: three picks that keep the most overlap. For a title, also a **Similar** shelf from TMDB |
| **Two or more, with a match** | The picks on the outside, what they share in the middle | The shared list with the role played in each pick |
| **Two or more, no match** | The picks with nothing between them | With three or more picks, the one that breaks the match and what you would get without it; with two, a button to remove either |

<div align="center">
<img src="docs/screenshot-match.png" alt="Interstellar and The Martian joined through Matt Damon and Jessica Chastain, with their roles in each film listed on the right" width="900">
</div>

- **Pivot.** Click anything in the shared list to start again from it in the other direction: from two films to Matt Damon, from Matt Damon to his filmography.
- **Movies and TV together.** A film and a series can be intersected with each other, and an actor's credits cover both.
- **Similar shelf.** Each recommendation carries a badge with the number of lead actors it shares with your title, and the ones with the most come first.

> [!NOTE]
> Talk shows, news, reality TV, documentaries and any credit billed as "Self" are left out of an actor's credits. Otherwise two actors who sat on the same late-night couch would count as having worked together.

## 🧭 How it fits together

```text
┌──────────────────────────────┐
│  Browser · Vue 3 app         │
│  search, chart, side panel   │
└──────────────┬───────────────┘
               │  GET /api/<function>?…
               ▼
┌──────────────────────────────┐
│  Vercel                      │
│  CDN cache → functions (api/)│
│  adds MOVIEDB_API_KEY        │
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│  TMDB API v3                 │
└──────────────────────────────┘
```

Posters and portraits are loaded by the browser straight from `image.tmdb.org`.

| Path | What it is |
|---|---|
| [`src/components/CastFinder.vue`](src/components/CastFinder.vue) | The page: selection state, search, intersection, next moves |
| [`src/components/ConstellationGraph.vue`](src/components/ConstellationGraph.vue) | The SVG chart |
| [`src/components/ResultsPanel.vue`](src/components/ResultsPanel.vue) | The side panel: your picks, matches, next moves, the Similar shelf |
| [`src/components/SearchBar.vue`](src/components/SearchBar.vue) | Search input with the grouped dropdown |
| [`src/helper/tmdb.js`](src/helper/tmdb.js) | Helpers for TMDB data: ids, genres, filtering, ranking |
| [`src/helper/invokeFunction.js`](src/helper/invokeFunction.js) | The one place the frontend calls `/api` |
| [`src/assets/nocturne.css`](src/assets/nocturne.css) | Colours, type and base classes |
| [`api`](api) | One serverless function per file, see [API](#-api) |
| [`vercel.json`](vercel.json) | Routing: assets as files, everything else to the app |

## 🎨 Theme

**Nocturne**: a dark blue-grey with a soft violet accent, set in Inter.

![#161826](https://img.shields.io/badge/-%23161826-161826?style=flat-square)
![#232532](https://img.shields.io/badge/-%23232532-232532?style=flat-square)
![#353b80](https://img.shields.io/badge/-%23353b80-353b80?style=flat-square)
![#9184d9](https://img.shields.io/badge/-%239184d9-9184d9?style=flat-square)
![#e9e9ed](https://img.shields.io/badge/-%23e9e9ed-e9e9ed?style=flat-square)

## 📜 Scripts

| Command | What it does |
|---|---|
| `npm start` | `vercel dev` at `http://localhost:3000`: the app with hot reload plus the functions in `api/` |
| `npm run serve` | The app alone with hot reload at `http://localhost:8080`; `/api` is forwarded to port 3000 |
| `npm run build` | Production bundle into `dist/` |
| `npm run lint` | Lints and fixes the source |

There are no automated tests.

## 🚀 Setup

<details>
<summary><b>1. Get a TMDB key</b></summary>

<br>

Create a free account at [themoviedb.org](https://www.themoviedb.org/) and request an API key under **Settings → API**. The app uses the v3 key, the short one, not the long read-access token.

</details>

<details>
<summary><b>2. Link the Vercel project</b></summary>

<br>

```bash
npm install
npx vercel login
npx vercel link
```

Add the key to the Vercel project as the environment variable `MOVIEDB_API_KEY`. `vercel dev` pulls it from there, so the key is never kept in the repo.

</details>

<details>
<summary><b>3. Run it</b></summary>

<br>

```bash
npm start
```

Open `http://localhost:3000`.

The script is called `start` because the Vercel CLI refuses to run from a script named `dev`.

> [!NOTE]
> `npm run serve` on its own gives you a page whose search finds nothing. It has no functions of its own and expects `npm start` to be running next to it.

</details>

## ⚙️ Behind the scenes

### 🔌 API

*Vercel serverless functions in [`api`](api), all `GET`.*

| Function | Parameter | TMDB endpoint |
|---|---|---|
| `searchMulti` | `search` | `/search/multi` |
| `searchCast` | `search` | `/search/person` |
| `searchMovie` | `search` | `/search/movie` |
| `getCastForMovieId` | `movieId` | `/movie/{id}/credits` |
| `getCastForTvId` | `tvId` | `/tv/{id}/aggregate_credits` |
| `getCreditsForPersonId` | `personId` | `/person/{id}/combined_credits` |
| `getDetailsForPersonId` | `personId` | `/person/{id}` |
| `getRecommendationsForMovieId` | `movieId` | `/movie/{id}/recommendations` |
| `getRecommendationsForTvId` | `tvId` | `/tv/{id}/recommendations` |

- The functions exist to keep the TMDB key on the server. They pass TMDB's answer through unchanged.
- `searchMovie` is not called by the current app, which searches titles through `searchMulti`.

### 🗃️ Caching

The answer to "who was in this film" is the same for everyone and rarely changes, so it is cached at every step.

| Where | What | How long |
|---|---|---|
| Vercel CDN | Search results | 1 hour |
| Vercel CDN | Cast, credits, person details, recommendations | 1 day |
| Vercel CDN | A stale answer while a fresh one is fetched | Up to 7 days |
| Browser | Any response | 1 minute |
| The open page | Every search and lookup already made | Until reload |

Requests are `GET` rather than `POST` for this reason: both the browser and the CDN can reuse them. Errors are never cached.

### 🧮 Matching and ranking

*All in [`src/helper/tmdb.js`](src/helper/tmdb.js) and [`CastFinder.vue`](src/components/CastFinder.vue).*

- **Identity.** TMDB numbers movies and TV shows separately, so the same id can mean one of each. Everything is keyed as `movie-<id>`, `tv-<id>` or `person-<id>`.
- **Mixed lists.** TMDB scores the popularity of movies and of TV on different scales. A shared list is ranked within each kind first and then merged, so neither takes every top spot.
- **TV casts** are ordered by number of episodes, the nearest thing to a film's billing order.
- **Best next moves** for a title come from the credits of its six top-billed actors; for an actor, from the casts of their four top titles. Candidates are ordered by how much overlap they keep.
- **No picture, no entry.** Search results, cast and credits without a poster or portrait are skipped.

## 🚢 Deploy

The app runs on Vercel: `npm run build` produces `dist/`, and each file in `api/` becomes a function. The project needs `MOVIEDB_API_KEY` set for the production environment.

---

<div align="center">
<sub>Built with Vue, Vercel and a lot of late-night "where do I know them from?"</sub>
<br>
<sub>This product uses the TMDB API but is not endorsed or certified by TMDB.</sub>
</div>
