# Mask Guidance for Napas

This file defines how Napas recommends masks based on air quality. Use it to build the mask recommendation feature. Keep all thresholds and mask data in **one config file** (`lib/maskGuidance.ts`) so they're easy to review and change.

## Principles

- **Mask of choice:** users can always pick any mask. The app never hides or removes options. It only nudges toward better protection when the air gets worse.
- **Show protection levels:** always display each mask's protection rating, so a cloth mask on a bad day doesn't look as good as an N95.
- **Relaxed at low levels:** at Low and Moderate levels, keep the tone light. Any mask (or none) is fine.

## Air quality scales

### U.S. AQI (0–500), used by most free APIs

| AQI | Category | Color |
|---|---|---|
| 0–50 | Good | Green |
| 51–100 | Moderate | Yellow |
| 101–150 | Unhealthy for Sensitive Groups | Orange |
| 151–200 | Unhealthy | Red |
| 201–300 | Very Unhealthy | Purple |
| 301+ | Hazardous | Maroon |

### Canada AQHI (1–10+), used in Canada except Québec

| AQHI | Health risk |
|---|---|
| 1–3 | Low |
| 4–6 | Moderate |
| 7–10 | High |
| 10+ | Very High |

The AQHI combines ozone, nitrogen dioxide (NO₂), and fine particulate matter (PM2.5). Supporting AQHI is a nice-to-have; start with U.S. AQI.

## Mask options (all shown in the app)

| Mask | Protection | Notes |
|---|---|---|
| N95 / P100 respirator | ⭐⭐⭐ Best | NIOSH-certified to filter at least 95% (N95) or 99.97% (P100) of test particles. A real one has "NIOSH" and "N95" or "P100" printed on it. When it seals well, it cuts exposure at least 10× (CDC). Head straps seal better than ear loops |
| KN95 / KF94 | ⭐⭐ Good | Canada lists them as N95 equivalents. The U.S. EPA treats them as a backup when N95s are scarce ("expected to provide greater protection than surgical masks"). Ear loops often seal less well |
| Surgical mask | ⭐ Limited | Not designed to seal to the face; "limited or no protection" from fine particles (CDC) |
| Cloth mask / bandana / scarf / gaiter | ⭐ Limited | Same as surgical, per the CDC |

Surgical and cloth masks keep separate rows so people can find the mask they own. Both get the same rating, because the CDC and EPA don't rate one above the other.

## Recommendation mapping

| U.S. AQI | AQHI | Recommendation | Message tone |
|---|---|---|---|
| 0–100 (Good / Moderate) | 1–6 | Mask of choice: any mask or none | Relaxed, e.g., "Air looks good. Wear whatever you like." |
| 101–150 (Unhealthy for Sensitive Groups) | 4–6 | Mask of choice; sensitive groups might prefer an N95/KN95 | Light, informative |
| 151–200 (Unhealthy) | 7–10 | N95 recommended (KN95/KF94 if that's what you have). "If a surgical or cloth mask is all you have, it gives limited protection, so also limit time outside." | Clear nudge |
| 201–300 (Very Unhealthy) | 10+ | N95/KN95/P100 recommended; limit time outside | Firm |
| 301+ (Hazardous) | 10+ | N95/P100 recommended; stay indoors if you can | Firm, clear warning |

**Sensitive groups** include children, older adults, pregnant people, and people with asthma, COPD, or heart disease.

## Special rules

1. **Check the main pollutant.** Masks filter **particles** (PM2.5, PM10), not gases. If the dominant pollutant is a gas (ozone, NO₂, SO₂ or CO) and the level is Unhealthy for Sensitive Groups or worse, show: "Masks help less with this type of pollution. Reducing outdoor activity helps more."
2. **Fit tip:** at Unhealthy and above, show a short tip: "Make sure your mask covers your nose and chin and seals around the edges. Facial hair stops a mask from sealing." (EPA: a poorly fitting respirator can give the same exposure as no respirator.)
3. **Young children:** from Unhealthy for Sensitive Groups and above, show: "Masks aren't recommended for children under 2. Keep them indoors when the air is bad." (CDC: masks and respirators should not be worn by children under 2. EPA: NIOSH respirators don't come in sizes for very young children.)
4. **Health disclaimer:** always show, in small text: "General information, not medical advice. If you have heart or lung conditions or are pregnant, talk to your doctor before using a respirator."

## Open questions

1. ~~**AQHI column.**~~ **Resolved (Nov 2026).** The AQHI doesn't convert one-to-one with the U.S. AQI, so the app uses AQHI levels directly (`lib/aqhi.ts`):
   - Low / Moderate: no mask needed.
   - High: people at risk, an N95 or KN95 can help outdoors.
   - Very high: N95 for everyone outdoors.
   - The gas rule and tips apply as for the U.S. AQI.
   - The activity messages are Environment Canada's official wording.
2. **McMaster rapid review not yet read.** The site blocks automated downloads. Read a locally saved copy before citing it in the app, or drop it from the sources.

## Sources (link these in the app's About or Info screen)

- AirNow, AQI Basics: https://www.airnow.gov/aqi/aqi-basics/
- Government of Canada, About the AQHI: https://www.canada.ca/en/environment-climate-change/services/air-quality-health-index/about.html
- Public Health Agency of Canada, Using a respirator mask during wildfire smoke events: https://www.canada.ca/en/public-health/services/publications/healthy-living/using-respirator-mask-during-wildfire-smoke-events.html
- EPA, Strategies to Reduce Exposure Outdoors (clinician course, last updated Oct 29, 2026): https://www.epa.gov/node/297125
  - "Paint masks, dust masks or surgical masks do not prevent smoke inhalation."
  - KN95s "are expected to provide greater protection than surgical masks (i.e., facemasks), homemade masks or improvised mouth and nose covers like bandanas and scarves."
  - "Exposure while wearing a poorly fitting respirator can be the same as that from not wearing it."
  - "NIOSH Approved® respirators do NOT come in sizes suitable for very young children."
- CDC NIOSH Science Bulletin, How to Protect Workers and the Public from Wildfire Smoke (Jan 13, 2025): https://www.cdc.gov/niosh/bulletin/2025/wildfire-smoke.html
  - Masks such as cloth and surgical masks, and bandanas, "are not designed to seal to your face" and "may provide limited or no protection from breathing in very small airborne particles."
  - "When correctly worn with the proper fit, a respirator can reduce your exposure by a minimum of 10 times."
  - Respirators "only filter out particles. They do not protect against gases or vapors."
  - "Facial hair can cause tight-fitting respirators to leak."
  - "Masks and respirators should not be worn by children younger than 2 years old."
  - "if you have a heart or lung problem, you should talk to your doctor before wearing a respirator."
- McMaster rapid review, Masks and wildfire smoke: https://macsphere.mcmaster.ca/bitstream/11375/31806/1/rep73_wildfire-masking_1_report_2024-07-31.pdf
