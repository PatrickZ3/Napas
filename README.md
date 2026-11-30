<p align="center">
  <img src="assets/logo.svg" width="96" height="96" alt="Napas logo: three white wind lines on a green-to-blue gradient">
</p>

<h1 align="center">Napas</h1>

<p align="center">
  <strong>Check the air quality where you are, and whether you need a mask.</strong><br>
  A free, installable web app (PWA) built with Next.js and TypeScript.
</p>

<p align="center">
  <a href="https://napas-chi.vercel.app"><strong>Open the live app →</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/start.png" width="200" alt="Start screen: logo, location button and city search">
  <img src="docs/screenshots/result-bad-air.png" width="200" alt="Beijing: AQI 289, Very Unhealthy, with N95 mask advice">
  <img src="docs/screenshots/result-canada-aqhi.png" width="200" alt="Toronto: official Canadian AQHI of 3, Low risk, no mask needed">
  <img src="docs/screenshots/details.png" width="200" alt="Forecast and mask guide sections">
</p>

*Napas* is Indonesian for "breath". The tagline, *breathe easy*, comes from *bernapas lega*: to breathe a sigh of relief.

## What it does

- **Shows the air quality where you are,** using your phone's location or a city search, anywhere in the world. You get a number, a color, and a plain-language level such as "Unhealthy".
- **Says whether you need a mask, and which one.** The advice follows CDC, U.S. EPA and Health Canada guidance. If the main pollutant is a gas such as ozone, it says a mask won't help much and tells you to cut outdoor activity instead.
- **Uses Canada's official index in Canada.** For Canadian locations, the main reading is the Air Quality Health Index (AQHI) from the nearest Environment Canada monitoring station, with the government's own health messages.
- **Explains the details:** what's in the air, the forecast, a mask guide with honest ratings, and nearby pharmacies and hardware stores that often sell N95s.
- **Installs like an app.** On iPhone: Safari → Share → Add to Home Screen. It opens full screen and remembers your last place.
- **Free for everyone.** No accounts, no ads, no subscriptions, and no server to pay for.

> Napas gives general information, not medical advice.

## Why I built it

> ✏️ *Draft. Rewrite this in your own words before you share the repo.*

Air quality is a health issue that many people don't track until it's bad, like during the 2023 wildfire smoke in Toronto. And the advice that matters most, "should I wear a mask, and which one?", is spread across several government sites. I built Napas as a portfolio project for digital health roles. I wanted to show I can turn public health guidance into a clear, accurate, accessible tool, and be honest about where the evidence stops.

## How it works

Napas has **no backend**. Vercel hosts the built files for free, and the user's phone does everything else: it gets the location, calls free public data services directly, and works out the advice on the device.

```mermaid
flowchart LR
    V["Vercel<br/>(hosts the static files)"] -- "app code, once" --> P
    subgraph P["User's phone (browser / home-screen app)"]
        UI["Screens<br/>components/"] --> L["Advice logic<br/>lib/ (tested)"]
    end
    P -- "air quality + forecast" --> OM["Open-Meteo<br/>Air Quality API"]
    P -- "city search" --> GC["Open-Meteo<br/>Geocoding"]
    P -- "official AQHI (Canada)" --> EC["Environment Canada<br/>MSC GeoMet"]
    P -- "nearby stores (on request)" --> NM["OpenStreetMap<br/>Nominatim"]
```

Some decisions worth calling out:

- **One file per data source** (`lib/airQuality.ts`, `lib/geocoding.ts`, `lib/canadaAqhi.ts`, `lib/nearbyStores.ts`). Each one turns the provider's response into the app's own types. To switch providers, you change one file.
- **The health logic is plain, tested functions** with no UI code: AQI levels, mask advice, AQHI rounding, forecast summaries. The thresholds and wording all live in `lib/maskGuidance.ts` and `lib/aqhi.ts`, with their sources in comments.
- **It fails gently.** If Environment Canada is unreachable, the app falls back to the U.S. AQI. If the store search is slow or fails, the general "where to buy" list still shows. Every error has a "Try again" button.
- **Time zones are handled as text.** Forecast times stay in the location's local time, so Beijing's 3 pm doesn't show as Toronto's 2 am.
- **Privacy by design.** There's no server, no accounts and no analytics. The location is rounded to about 1 km before the store search, and the last place is saved only on the phone.

## How the mask advice is decided

The full reasoning and quotes are in [`docs/mask-guidance.md`](docs/mask-guidance.md). In short:

| Air quality (U.S. AQI) | Advice |
|---|---|
| Good / Moderate (0–100) | No mask needed. Wear one if you like. |
| Unhealthy for Sensitive Groups (101–150) | Sensitive groups: an N95 or KN95 can help outdoors. |
| Unhealthy (151–200) | Everyone: a well-fitted N95 outdoors, and limit time outside. |
| Very Unhealthy (201–300) | An N95, KN95 or P100 outdoors, and limit time outside as much as you can. |
| Hazardous (301+) | Stay indoors if you can. If you must go out, an N95 or P100. |

- **The evidence behind it:** the CDC and EPA say a well-fitted NIOSH N95 is the most protective option, and that surgical and cloth masks give "limited or no protection" from fine particles. They also say masks don't filter gases, and that children under 2 shouldn't wear them.
- **Napas's own choices:** the exact thresholds for mask advice, the wording, and the AQHI rounding and colors. These are labeled as Napas's choices in the code and in the app.
- **No product pushing:** the app names mask types, never brands, and doesn't link to any shop.

## Quality

- **64 unit tests** (Vitest) for the logic: every AQI boundary (50/51, 100/101, …), the mask and gas rules, AQHI rounding ("10+"), forecast summaries, nearest-station choice, store sorting and the privacy rounding.
- **Lighthouse** (live site, mobile, Nov 2026): **Accessibility 100 · Best Practices 100 · SEO 100 · Performance 87–99**.
- **Accessibility:**
  - Color is never the only signal: every colored dot has its level written next to it.
  - All text passes WCAG AA contrast.
  - It works with a keyboard and with screen readers.
  - Animations stop when the phone's reduced-motion setting is on.

## Tech stack

- **Next.js 16** (App Router) as a static export, **React 19**, **TypeScript**
- **Tailwind CSS 4**, with a small "Mint & Sky" color palette in `app/globals.css`
- **Vitest** for tests, **ESLint** for linting
- **PWA:** web app manifest, iPhone home-screen settings, app icons made from one master SVG with `sharp`
- **Hosting:** Vercel (free Hobby plan). Every push to `main` deploys automatically.

## Run it locally

You need **Node.js 24**.

```sh
npm install
npm run dev        # http://localhost:3000
npm test           # run the unit tests
npm run lint       # check the code
npm run build      # build the static site into out/
npm run icons      # rebuild all app icons from assets/logo.svg
```

There are no API keys or environment variables to set up.

Two things that only work in a real browser:
- **Browser location** needs `localhost` or HTTPS. To test it on a phone, use the deployed site.
- **The nearby-store search** won't work from Node.js scripts or curl. OpenStreetMap's Nominatim service requires the app-identifying header that browsers send.

## Project structure

```
app/          page, layout, styles, web app manifest, icons
components/   screens and UI pieces (start screen, reading, details, store list…)
lib/          data access (one file per service) and the tested health logic
docs/         mask guidance with sources, and README screenshots
assets/       master logo (source for every icon)
scripts/      icon generator
```

## Limitations

- **The U.S. AQI is an estimate** from a global forecast model, with roughly 45 km grid squares. It can lag behind sudden wildfire smoke, so the app tells people to trust their senses.
- **The official AQHI covers Canada except Québec,** which doesn't use it. Other places use the U.S. AQI.
- **The store list can't know what's in stock,** so the app tells people to call ahead.
- **iPhone users install it by hand** from Safari. There's no App Store version and no home-screen widget.
- **Napas is general information, not medical advice.**

## Data sources and credits

- Air quality and forecasts: [Open-Meteo](https://open-meteo.com) (CC BY 4.0), based on [CAMS](https://atmosphere.copernicus.eu) (Copernicus Atmosphere Monitoring Service)
- City search: Open-Meteo Geocoding, based on [GeoNames](https://www.geonames.org)
- Official AQHI: Data Source: [Environment and Climate Change Canada](https://eccc-msc.github.io/open-data/licence/readme_en/) (ECCC Data Server End-use Licence)
- Nearby stores: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [Nominatim](https://nominatim.org)
- Health guidance:
  - [U.S. EPA / AirNow, AQI basics](https://www.airnow.gov/aqi/aqi-basics/)
  - [CDC NIOSH, wildfire smoke](https://www.cdc.gov/niosh/bulletin/2025/wildfire-smoke.html)
  - [U.S. EPA, reducing smoke exposure](https://www.epa.gov/node/297125)
  - [Public Health Agency of Canada, respirator masks during wildfire smoke](https://www.canada.ca/en/public-health/services/publications/healthy-living/using-respirator-mask-during-wildfire-smoke-events.html)
  - [Government of Canada, about the AQHI](https://www.canada.ca/en/environment-climate-change/services/air-quality-health-index/about.html)

Napas is an independent project. It isn't affiliated with or endorsed by any of these organizations.
