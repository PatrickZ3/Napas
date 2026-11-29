// Turns the hourly AQI forecast into two simple summaries:
// - the worst hour in the next 24 hours
// - the worst AQI for each of the next few days
//
// Times are the LOCATION's local time as text, e.g. "2026-11-29T15:00"
// (we ask Open-Meteo for timezone=auto). We read them as text on purpose:
// turning them into JavaScript Dates would shift them into the phone's own time zone,
// and Beijing's 3 pm would show up as Toronto's 2 am.

export type HourlyAqi = { time: string; aqi: number };
export type DailyAqi = { date: string; aqi: number };

// The worst hour among the next 24 (the forecast starts at the current hour).
// If two hours tie, the earlier one wins. Returns null if there's no forecast.
export function worstInNext24Hours(forecast: HourlyAqi[]): HourlyAqi | null {
  let worst: HourlyAqi | null = null;
  for (const hour of forecast.slice(0, 24)) {
    if (worst === null || hour.aqi > worst.aqi) worst = hour;
  }
  return worst;
}

// The worst AQI of each day, starting TOMORROW (today is covered by the 24-hour summary).
export function dailyWorst(forecast: HourlyAqi[], days = 4): DailyAqi[] {
  const today = forecast[0]?.time.slice(0, 10);
  const byDate = new Map<string, number>(); // "2026-11-30" → highest AQI that day

  for (const hour of forecast) {
    const date = hour.time.slice(0, 10); // "2026-11-30T15:00" → "2026-11-30"
    if (date === today) continue;
    byDate.set(date, Math.max(byDate.get(date) ?? 0, hour.aqi));
  }

  // A Map remembers insertion order, and the forecast is already in time order.
  return [...byDate].slice(0, days).map(([date, aqi]) => ({ date, aqi }));
}

// "2026-11-29T15:00" → "3 pm"
export function formatHour(time: string): string {
  const hour = Number(time.slice(11, 13));
  const suffix = hour < 12 ? "am" : "pm";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${suffix}`;
}

// "2026-11-30" → "Mon"
export function formatDay(date: string): string {
  // Midnight UTC + getUTCDay() gives the weekday of that calendar date,
  // whatever time zone the phone is in.
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][weekday];
}
