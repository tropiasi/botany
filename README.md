# 🌿 Botany

**Botany** is a premium gardening web app for discovering, growing and managing exotic fruits and tropical plants: dragon fruit, rambutan, mangosteen, lychee, jabuticaba and 21 more species.

It is a fully static React app. All your data lives in your browser's LocalStorage, so there is no backend, no account, and it deploys to GitHub Pages in one push.

---

## Features

| Area | What you can do |
| --- | --- |
| **Dashboard** | Greeting, garden statistics, tasks due today, upcoming care for the next 7 days, growth overview, "fruit of the day", featured exotic fruits, recent harvests, latest journal entry and a daily grower's tip. |
| **Encyclopedia** | 26 exotic species with search (name, scientific name, origin, flavour), category chips, filters (difficulty, climate, water needs, native region, container-friendly, self-fertile) and sorting (A–Z, easiest, fastest to fruit, most cold-hardy). |
| **Plant profiles** | Botanical photography, origin, family, flavour, sunlight, watering, soil & pH, temperature range & USDA zones, humidity, mature size, time to fruit, harvest season, a 6-step cultivation guide, care essentials, pests, a growth timeline, pro tips, related guides and similar species. |
| **My Garden** | Add, edit and delete plants with nickname, location, planting date, growth stage, health, watering/fertilizing intervals, notes and an optional photo URL. Search, filter by location or stage, sort, group by location, grid/list views and one-tap watering. |
| **Growth tracking** | Seven stages from Seed → Germination → Seedling → Juvenile → Flowering → Fruiting → Harvest, with an interactive timeline, recorded stage dates, a progress ring and an estimate of time to first harvest. |
| **Care calendar** | Month view and 30-day agenda generated from each plant's watering and fertilizing schedule, plus custom reminders (pruning, repotting, pollination, treatment…). Overdue alerts, filters by task type, tick-off with undo, and an optional daily browser notification. |
| **Care history** | Every watering, feeding, pruning, repotting, pollination or treatment is logged per plant. |
| **Harvests** | Log harvests in fruits, g, kg or lb with quality ratings and notes. Monthly yield chart (with table view), yield by species, totals and top producer. |
| **Journal** | Dated entries with mood, weather, tags and optional plant link. Search, filter by mood, tag or plant, grouped by month. |
| **Growing guides** | 8 in-depth guides: seed germination, soil mixes, hand pollination, containers, overwintering, natural pest control, pruning for fruit, harvesting & ripening. |
| **Favorites** | Heart any species to build a wish-list orchard. |
| **Settings** | Your name, metric/imperial units, reminders, JSON backup export/import, load the sample garden, erase all data. |
| **Quick search** | Press <kbd>⌘K</kbd> / <kbd>Ctrl+K</kbd> to jump to any plant, species or guide. |

On first launch Botany loads a small sample garden so every screen has something to show. Erase it from **Settings → Your data**.

## Tech stack

- [React 18](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite 5](https://vitejs.dev)
- [Tailwind CSS 3](https://tailwindcss.com) with a custom forest / lime / cream / earth palette
- [React Router](https://reactrouter.com) (`HashRouter`, so deep links work on GitHub Pages)
- [Lucide](https://lucide.dev) icons, self-hosted Fraunces & Inter variable fonts

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173/botany/
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

Requires Node.js 18 or newer (20+ recommended).

## Deploying to GitHub Pages

1. Push this project to a GitHub repository (default branch `main`).
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).

The workflow in `.github/workflows/deploy.yml` installs dependencies, builds with the right base path and publishes `dist/` to Pages. Your site will be at `https://<user>.github.io/<repo>/`.

### Vite base path

GitHub Pages serves project sites from a sub-path, so `vite.config.ts` reads the base from the `BASE_PATH` environment variable:

```ts
base: process.env.BASE_PATH ?? '/botany/',
```

- The workflow sets `BASE_PATH=/<repo-name>/` automatically (or `/` for a `<user>.github.io` repository).
- Locally it defaults to `/botany/`. Run `BASE_PATH=/ npm run build` for a custom domain or root hosting.

Because routing uses `HashRouter` (`/#/garden/…`), refreshing any page works without a `404.html` workaround.

## Data & privacy

- Everything is stored under the `botany:state:v1` key in LocalStorage. Nothing is sent to a server.
- Use **Settings → Export backup** to download a JSON file, and **Import backup** to restore it on another device or browser.
- Open tabs stay in sync through the `storage` event.

## Photography

Species photos are loaded at runtime from Wikipedia / Wikimedia Commons (freely licensed, mostly CC BY-SA or public domain) through the CORS-enabled MediaWiki API, in a single request, and cached for a week. If the network is unavailable or an image fails, Botany shows generated botanical artwork in the species' colours instead, so the layout never breaks. You can also set your own photo URL for any plant in your garden.

## Project structure

```
src/
  components/   Layout, modals, forms, cards, timeline, toast, command palette, UI primitives
  data/         species.ts (26 species) and guides.ts (8 guides)
  lib/          dates, units, ids, image loading
  pages/        Dashboard, Encyclopedia, SpeciesDetail, Garden, PlantDetail, Calendar,
                Harvests, Journal, Guides, Favorites, Settings
  store/        LocalStorage-backed state, actions, agenda builder, sample garden
  types.ts      Shared types
```

### Adding a species

Append an object to `SPECIES` in `src/data/species.ts`. Set `wiki` to the exact English Wikipedia article title and the photo is picked up automatically. `palette` sets the colours of the fallback artwork.

## Disclaimer

Growing information is a general guide. Always adapt it to your local climate, and note that some fruit (e.g. starfruit for people with kidney disease, cherimoya seeds) can be harmful.

## License

MIT
