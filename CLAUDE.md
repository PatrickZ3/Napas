# CLAUDE.md

This file guides Claude Code (claude.ai/code) when working in this repository.

## Repository status

The project is set up with Next.js 16.4 (App Router), React 19.3, TypeScript 5.9, Tailwind 4.3 and ESLint 9. Built so far: location + city search, the main reading with mask advice, and the "More details" sections. Code layout: `lib/` holds the data and logic (plain functions, tested), `components/` holds the UI, `docs/` holds the content specs.

@AGENTS.md

This version of Next.js is newer than most training data. Read `node_modules/next/dist/docs/` before using a Next.js API.

- `npm run dev`: run locally at http://localhost:3000
- `npm run build`: static export into `out/` (`output: "export"` in `next.config.ts`)
- `npm run lint`: ESLint
- `npm run icons`: rebuilds every app icon from the master logo `assets/logo.svg`, using `scripts/make-icons.mjs` and `sharp`.
  - It writes `app/icon.svg` (browser tab), `app/apple-icon.png` (180×180 iPhone), and `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png` (manifest).
  - Never edit the generated icons by hand.
- `npm test`: Vitest unit tests (`lib/*.test.ts`) for the AQI levels and mask advice. Run a single file with `npx vitest run lib/aqi.test.ts`, or a single test with `-t "<name>"`.

Node.js 24 LTS is required (`engines.node` in `package.json`; Vercel reads it too). Keep `@types/node` on `^24`. Keep `next` and `eslint-config-next` on the same version. Keep `tailwindcss` and `@tailwindcss/turbopack` on the same version too.

- Remote: `https://github.com/PatrickZ3/Napas.git`
- Default branch: `main`
- Live app: https://napas-chi.vercel.app (Vercel Hobby). Every push to `main` deploys automatically.

# Napas — Air Quality & Mask Advice App

## About the project

**Napas** is a small health-tech app that shows the current air quality for the user's location and recommends what kind of mask (if any) to wear.

The name is the Indonesian word *napas*, meaning "breath" (as in *bernapas*, "to breathe").

This is a **portfolio project** for job applications in eHealth / digital health. It should be small, polished, and easy to demo. The deadline is **mid-December 2026** (about one week of focused work), because a second app comes after it.

## About me (the developer)

- I have some **Next.js** and **TypeScript** knowledge, but I'm **not experienced at building apps**. Explain things simply, in plain language, with analogies where they help. Don't assume I know jargon.
- I want to **understand every part of the code**, because I will explain it in interviews.
- Please explain your reasoning briefly when you make changes, and keep code simple and readable over clever.

## Tech stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS** for styling
- Built as a **PWA** (Progressive Web App) so it can be added to the iPhone home screen and feel like a native app
- Deployed on **Vercel** (free tier)
- No database and no user accounts for the first version

## Architecture (decided)

- **$0 cost is a hard requirement**, for me and for users: no paid services, API keys, subscriptions, or App Store.
- **Everything runs in the user's browser/phone.** Our own code runs no server: no API routes, no server-side data fetching, no database. Next.js is built as a static site (`output: 'export'`), and Vercel just serves the files.
- The phone gets its location from the browser, calls Open-Meteo directly, works out the mask advice in our code, and shows it.
- Show credit for the data source in the app (Open-Meteo attribution).
- Local dev: `npm run dev` → `http://localhost:3000`. Browser location only works on `localhost` or HTTPS, so test location on a phone with the Vercel deploy.

## Core features (MVP)

1. **Get location**: ask for the browser's location; if denied, let the user search for a city.
2. **Show air quality**: display the current Air Quality Index (AQI) with a clear number, a color, and a plain-language label (e.g., "Good", "Unhealthy").
3. **Mask recommendation**: based on the AQI, show what mask to use and a short reason why.
4. **Pollutant details**: show the main pollutants (e.g., PM2.5, PM10, ozone) in a simple expandable section.
5. **Short forecast**: show the next few hours or days if the data source provides it.
6. **Health disclaimer**: a visible note that this is general information, not medical advice.

## Nice-to-have (only if time allows)

- Dark mode
- ~~Remember the last searched location (localStorage)~~ **Built**: `lib/savedPlace.ts`, read with `useSyncExternalStore` in `app/page.tsx`. A saved "Your location" is shown as "Your last location".
- Daily notification when the air quality is bad
- ~~Canada's AQHI~~ **Built** (see "Canada AQHI" below).

## Data source

- Use a **free air quality API** that requires no paid plan. A good starting candidate is the **Open-Meteo Air Quality API** (free, no API key).
- Please check the API's current documentation before using it, and keep all API calls in one file (e.g., `lib/airQuality.ts`) so the source is easy to swap later.

### Canada AQHI (built Nov 2026)

- **Data:** `lib/canadaAqhi.ts`, the only file that talks to Environment and Climate Change Canada (MSC GeoMet, `api.weather.gc.ca`, free, no key, CORS `*`).
  - Observations: `aqhi-observations-realtime` with `bbox` and `latest=true`. The nearest station within 25 km is used, and readings older than 6 h are ignored.
  - Forecast: `aqhi-forecasts-realtime` with `location_id` and `aqhi_type=AQHI-Forecast-Period`, newest first, `limit=1`. Periods are Today, Tonight, Tomorrow, Tomorrow Night and "Day 3", which we show as "Day after tomorrow".
- **When it's used:**
  - For searched places, only when `countryCode === "CA"`, so Detroit doesn't get Windsor's station. For "Your location", whenever a station is near.
  - Québec doesn't use the AQHI (no stations), so it falls back to the U.S. AQI.
  - Fetch errors return `null` and the U.S. AQI is shown; the page never fails because of ECCC.
- **Logic:** `lib/aqhi.ts`.
  - Official levels: Low 1–3, Moderate 4–6, High 7–10, Very high 10+.
  - Official health messages for the general population and for people at risk.
  - **Our choices:** round to the nearest whole number (min 1), and show above 10 as "10+" (a rounded 10 is High). One color per value, approximating the official blue→red chart (unverified). Masks: High is like U.S. "Unhealthy for Sensitive Groups"; Very high is like "Unhealthy".
  - Mask/gas rule uses Open-Meteo's main pollutant.
- **Licence:** ECCC Data Server End-use Licence (free, commercial use allowed).
  - Must show "Data Source: Environment and Climate Change Canada" plus a licence link (done, under the AQHI reading).
  - Must not imply government endorsement or use their logos.

### Logo, home screen and PWA (built Nov 2026)

- **Logo "Breeze":** three white wind lines on a mint→sky gradient (`#2A7F64` → `#2B6FA3`).
  - `components/Logo.tsx` draws it inline, with `useId` for a unique gradient id per instance.
  - `assets/logo.svg` is the master for the icon files.
- **Start screen:** `components/StartScreen.tsx`. It has the gradient header (logo, "Napas", "breathe easy", one-line pitch), the location picker card overlapping the header, three feature lines, and `InstallHint`.
- **Result screen:** a top bar with the logo and "Change location". The reading is in a white card, followed by a "MASK" card (soft green), tips (soft blue), then More details.
- **PWA:** `app/manifest.ts` (standalone, colors, icons; `dynamic = "force-static"` for the static export). `appleWebApp` metadata and `viewport.themeColor` are in `app/layout.tsx`.
- **`InstallHint`:** "Save Napas as an app" with Safari Share → Add to Home Screen. It hides in standalone mode, using `useSyncExternalStore` with `matchMedia("(display-mode: standalone)")` or `navigator.standalone`.
- **Screenshots at phone width:** headless Chrome's window can't be narrower than ~500 px. Use the DevTools protocol `Emulation.setDeviceMetricsOverride` (390×844, mobile) on a local server of `out/`, rather than `--window-size`.

### Polish (Nov 2026)

- **Errors:** "Try again" buttons on the air quality error and on the store search error (an `attempt` counter in the effect dependencies).
- **Loading:** a pulsing placeholder card (`motion-reduce:animate-none`), plus a screen-reader-only `role="status"` line.
- **Accessibility:**
  - The place name is the result screen's `h1`.
  - The big number is `aria-hidden`, with `sr-only` text ("Air quality index 289").
  - Global `:focus-visible` outline in `--primary`. Tap targets are padded.
  - The header text is full white (no opacity).
  - `--mint-strong` `#236b54` is for small green text (`#2a7f64` on mint-soft is only 4.18:1).
- **Link preview:** `app/opengraph-image.png` (from `npm run icons`), plus `metadataBase`, `openGraph` and `twitter` in `app/layout.tsx`.
- **Lighthouse:**
  - Live site, mobile: Performance 95–99, Accessibility 100, Best Practices 100, SEO 100.
  - Local runs against `python -m http.server` score Performance ~50 because of an unattributable 4 s task (no compression, headless rendering). Measure performance on the live URL, not locally.

### Nearby stores (built Nov 2026)

- `lib/nearbyStores.ts` is the only file for this. It uses **Nominatim** (OpenStreetMap search, free, no key, CORS `*`) to find pharmacies and hardware stores within 3 km, and shows the closest 5.
- **Nominatim policy:** max 1 request/second, so the pharmacy and hardware searches run one after the other with a 1.1 s pause. Credit "© OpenStreetMap contributors" (shown).
  - It needs an app-identifying Referer/User-Agent. Browsers send the Referer automatically.
  - Node/curl requests get HTTP 403. That's expected; test store search in a real browser. **Don't spoof a browser User-Agent to get around it.**
- We tried the OSM **Overpass** API first, but its public server was often at capacity (HTTP 406/502), so we don't use it.
- **Privacy:** coordinates are rounded to 2 decimals (~1 km) before sending. Distances are computed on the phone with the exact location.
- Stores load only when "Where to get masks" is opened. There's a 15 s timeout; on any failure, only the general list is shown.
- Wording: "Places near … that often sell masks. Call ahead to check they have N95s." OpenStreetMap doesn't know stock.
- "Open in Maps" uses Apple Maps links (`maps.apple.com/?q=..&ll=..`).

### Open-Meteo facts (checked Nov 2026)

- **Air quality:** `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=..&longitude=..&current=..&hourly=..&timezone=auto`
  - Fields: `us_aqi` is the maximum of the per-pollutant values `us_aqi_pm2_5`, `us_aqi_pm10`, `us_aqi_ozone`, `us_aqi_nitrogen_dioxide`, `us_aqi_sulphur_dioxide` and `us_aqi_carbon_monoxide`. The highest per-pollutant value tells you the **main pollutant**.
  - Concentrations: `pm2_5`, `pm10`, `ozone`, `nitrogen_dioxide` (μg/m³).
  - The response has `current: {time, us_aqi, ...}` and `hourly: {time: [...], us_aqi: [...]}`. Errors return HTTP 400 with `{error: true, reason}`.
  - `forecast_days`: 0–7 (default 5). Outside Europe, the global model gives about 5 days.
- **The data is a model estimate, not ground sensors:** CAMS global, about 45 km grid outside Europe, updated about every 12 h. PM is a rolling 24 h average, so it lags sudden smoke.
- **Geocoding (city search):** `https://geocoding-api.open-meteo.com/v1/search?name=..&count=..&language=en`
  - Returns `{results: [{name, latitude, longitude, country, country_code, admin1, ...}]}`, and `results` is missing when nothing matches. Needs 2+ characters.
- **Browser calls work:** CORS is `access-control-allow-origin: *`. No API key.
- **Terms:**
  - Free tier is **non-commercial only**: no ads or subscriptions.
  - Limits: 10,000 calls/day, 5,000/hour, 600/min, counted per IP (i.e., per user's phone).
  - CC BY 4.0. **Required attribution:** credit Open-Meteo and the CAMS data provider, and "Location data based on GeoNames" for search.

## Mask recommendation logic

- Base the recommendations on **public health guidance** (e.g., Health Canada and the U.S. EPA AQI categories), not guesses.
- Keep the thresholds in **one config file** so they are easy to review and change.
- Add a comment in the code naming the source used for the thresholds, and link the source in the app.

### Decided mask & content plan

- **Mask rules live in [docs/mask-guidance.md](docs/mask-guidance.md).** That file is the source of truth for the scale, mask ratings, recommendation per level, the ozone/NO₂ rule, the fit tip and the disclaimer. Each rating is backed by the CDC/EPA quotes in its Sources section.
- Put the thresholds and mask data in `lib/maskGuidance.ts`.
- **Never push buying:**
  - In advice text, name mask types, never brands. No shopping links.
  - Always say "a basic disposable one is enough; fit matters more than price."
  - Real store names appear only in the "Where to get masks" nearby-stores list (decided Nov 2026). They're sorted by distance only, with no favorites, and each links to a map (directions), never to a shop.
- **Main screen is minimal.** It shows only:
  - the location
  - a colored dot with the AQI number
  - the level name in words (color is never the only signal)
  - one plain sentence, e.g. Good → "Air quality is good. Have a nice day!"; Unhealthy → "N95 or KN95 recommended outside."
  - small footer: "Estimated data · Open-Meteo · Not medical advice"
- **Under "More details" (collapsed):**
  - the main pollutant and its levels
  - the forecast
  - the mask guide table from docs/mask-guidance.md (all masks, with protection ratings)
  - where to get masks, by type of place: pharmacies, hardware stores, supermarkets/online, free public-health/Red Cross handouts during smoke events. Plus the tip: a real N95 has "NIOSH" printed on it.
- Note that the AQI is a modeled estimate and lags sudden smoke: "if it looks or smells smoky, trust your senses."

## Design

- Clean, calm, trustworthy look that suits a health app
- **Palette: "Mint & Sky"** (decided). The tokens live in `app/globals.css` and are used as Tailwind classes (`bg-primary`, `text-muted`, `bg-mint-soft`, `bg-sky-soft`, `border-border`, `bg-surface`).
  - Sky blue `#2b6fa3` is for things you can tap. Soft green is behind mask advice, and soft blue is behind tips.
  - Light theme only for now (`color-scheme: light`); dark mode is a nice-to-have.
  - Never use these colors for the AQI dot, which keeps the EPA's official colors from `lib/aqi.ts`.
  - All text passes WCAG AA. Re-check contrast when adding colors.
- Mobile-first (most people will use it on their phone)
- The AQI number and mask advice should be readable at a glance
- Accessible: good color contrast, and never use color alone to show meaning

## How to work with me

- **Plan before coding**: for each new feature, explain the plan first and wait for my OK.
- Build in small steps, and make sure the app runs after each step.
- Suggest a git commit after each working feature, with a clear message.
- If something is uncertain (an API detail, a health threshold), say so instead of guessing.
- Keep the scope small. If I ask for something that would put the deadline at risk, tell me.

## Definition of done

- Deployed on Vercel with a public link
- Works on iPhone Safari and can be added to the home screen
- A README with: what the app does, why I built it, the tech stack, screenshots, and the data and health-guidance sources
  - **Status (Nov 29, 2026):** README written, with live screenshots in `docs/screenshots/` taken by headless Chrome at 390×844 against the live site, plus Lighthouse scores. The "Why I built it" section is a draft the developer must rewrite in their own words. When the UI changes, retake the screenshots and update the test count and Lighthouse scores in the README.
