// Normales mensuelles (2016-2025) des villes, depuis l'archive Open-Meteo
// (réanalyse ERA5, données CC BY 4.0). Écrit src/data/cities/climate.json.
// Usage : pnpm data:climate  (à lancer en CI : l'archive est quotas par IP)
import fs from "node:fs";
import { getAllCities } from "../src/data/cities/index";

const START = "2016-01-01";
const END = "2025-12-31";
const PAUSE_MS = 9000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Archive {
  daily: {
    time: string[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    precipitation_sum: (number | null)[];
  };
}

async function fetchCity(lat: number, lng: number): Promise<Archive> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    start_date: START,
    end_date: END,
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone: "Asia/Shanghai",
  });
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(
        `https://archive-api.open-meteo.com/v1/archive?${params}`,
        {
          headers: { "User-Agent": "Sinora/1.3 (+https://github.com/ramyozi/sinora)" },
          signal: AbortSignal.timeout(60_000),
        },
      );
      if (res.ok) return (await res.json()) as Archive;
      console.warn(`  HTTP ${res.status}, nouvel essai dans 65 s`);
    } catch (error) {
      console.warn(`  ${(error as Error).message}, nouvel essai dans 65 s`);
    }
    await sleep(65_000);
  }
  throw new Error("archive Open-Meteo indisponible");
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const out: Record<string, { tmax: number; tmin: number; rain: number; rainDays: number }[]> = {};

for (const city of getAllCities()) {
  const { lat, lng } = city.coordinates;
  console.log(city.slug);
  const { daily } = await fetchCity(lat, lng);
  const acc = Array.from({ length: 12 }, () => ({ tmax: [] as number[], tmin: [] as number[], rain: new Map<string, number>(), wet: new Map<string, number>() }));
  daily.time.forEach((day, i) => {
    const m = Number(day.slice(5, 7)) - 1;
    const ym = day.slice(0, 7);
    const a = acc[m]!;
    const tx = daily.temperature_2m_max[i];
    const tn = daily.temperature_2m_min[i];
    const p = daily.precipitation_sum[i];
    if (tx != null) a.tmax.push(tx);
    if (tn != null) a.tmin.push(tn);
    if (p != null) {
      a.rain.set(ym, (a.rain.get(ym) ?? 0) + p);
      a.wet.set(ym, (a.wet.get(ym) ?? 0) + (p >= 1 ? 1 : 0));
    }
  });
  const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
  out[city.slug] = acc.map((a) => ({
    tmax: round(mean(a.tmax)),
    tmin: round(mean(a.tmin)),
    rain: Math.round(mean([...a.rain.values()])),
    rainDays: round(mean([...a.wet.values()]), 0),
  }));
  await sleep(PAUSE_MS);
}

fs.writeFileSync(
  "src/data/cities/climate.json",
  JSON.stringify({ period: `${START.slice(0, 4)}-${END.slice(0, 4)}`, source: "Open-Meteo, archive ERA5 (CC BY 4.0)", cities: out }, null, 1) + "\n",
);
console.log(`${Object.keys(out).length} villes écrites.`);
