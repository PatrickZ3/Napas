# CLAUDE.md

This file guides Claude Code (claude.ai/code) when working in this repository.

## Repository status

The project is set up with Next.js 16.4 (App Router), React 19.3, TypeScript 5.9, Tailwind 4.3 and ESLint 9. So far there's only a placeholder page.

@AGENTS.md

This version of Next.js is newer than most training data. Read `node_modules/next/dist/docs/` before using a Next.js API.

- `npm run dev`: run locally at http://localhost:3000
- `npm run build`: static export into `out/` (`output: "export"` in `next.config.ts`)
- `npm run lint`: ESLint
- No test runner yet. Add Vitest when the AQI and mask logic is written.

Node.js 24 LTS is required (`engines.node` in `package.json`; Vercel reads it too). Keep `@types/node` on `^24`. Keep `next` and `eslint-config-next` on the same version. Keep `tailwindcss` and `@tailwindcss/turbopack` on the same version too.

- Remote: `https://github.com/PatrickZ3/Napas.git`
- Default branch: `main`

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
- Remember the last searched location (localStorage)
- Daily notification when the air quality is bad
- Support for Canada's AQHI (Air Quality Health Index) scale, since I'm in Toronto

## Data source

- Use a **free air quality API** that requires no paid plan. A good starting candidate is the **Open-Meteo Air Quality API** (free, no API key).
- Please check the API's current documentation before using it, and keep all API calls in one file (e.g., `lib/airQuality.ts`) so the source is easy to swap later.

## Mask recommendation logic

- Base the recommendations on **public health guidance** (e.g., Health Canada and the U.S. EPA AQI categories), not guesses.
- Keep the thresholds in **one config file** so they are easy to review and change.
- Add a comment in the code naming the source used for the thresholds, and link the source in the app.

### Decided mask & content plan

- **Scale:** US EPA AQI, all 6 official levels (Good, Moderate, Unhealthy for Sensitive Groups, Unhealthy, Very Unhealthy, Hazardous). Canada's AQHI comes later, if time allows.
- **Key facts from EPA / Health Canada guidance:**
  - A well-fitted NIOSH N95 is the most protective option. KN95/KF94 are acceptable, though their ear loops fit less snugly.
  - Cloth and surgical masks don't reliably filter fine particles.
  - Masks don't filter gases.
  - People who are pregnant or have a heart or lung condition should ask their doctor before wearing one.
- **Mask advice by level:**
  - Good/Moderate: no mask needed. Wearing one by choice is fine, and a basic one is plenty. Moderate adds "very sensitive people can take it easier outdoors."
  - USG: sensitive groups going outside wear an N95, KN95 or KF94. For everyone else it's optional.
  - Unhealthy and worse: everyone wears a well-fitted N95 outdoors (KN95/KF94 if that's all they have) and limits time outside.
  - **If ozone (a gas) is the main cause, never suggest a mask.** Say a mask won't help and to limit hard outdoor exercise.
- **Our own choices, not official rules** (say so in the code comments and in the app): mask advice starts at 101, and from 151 the advice steers people to "N95 specifically."
- **Never push buying:**
  - Name mask types, never brands or shops. No shopping links.
  - Always say "a basic disposable one is enough; fit matters more than price."
- **Main screen is minimal.** It shows only:
  - the location
  - a colored dot with the AQI number
  - the level name in words (color is never the only signal)
  - one plain sentence, e.g. Good → "Air quality is good. Have a nice day!"; Unhealthy → "Wear an N95 mask outside and limit time outdoors."
  - small footer: "Estimated data · Open-Meteo · Not medical advice"
- **Under "More details" (collapsed):**
  - the main pollutant and its levels
  - the forecast
  - a mask guide table: N95 / KN95-KF94 / surgical / cloth, with honest ratings
  - where to get masks, by type of place: pharmacies, hardware stores, supermarkets/online, free public-health/Red Cross handouts during smoke events. Plus the tip: a real N95 has "NIOSH" printed on it.
- Note that the AQI is a modeled estimate and lags sudden smoke: "if it looks or smells smoky, trust your senses."

## Design

- Clean, calm, trustworthy look that suits a health app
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
