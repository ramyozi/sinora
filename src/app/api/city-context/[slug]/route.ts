import type { NextRequest } from "next/server";
import { getCityBySlug } from "@/data/cities";
import { getAirQuality } from "@/lib/api/providers/air-quality";
import { getWeather } from "@/lib/api/providers/weather";
import type { CityContextSnapshot } from "@/lib/api/providers/city-context";

// Météo et qualité de l'air d'une ville, demandées par le planificateur pour
// les seules villes choisies. Le CDN garde chaque ville 30 minutes : Open-Meteo
// n'est plus appelé à chaque affichage pour les 52 villes.
export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/city-context/[slug]">,
) {
  const { slug } = await ctx.params;
  const city = getCityBySlug(slug);
  if (!city) return Response.json({ error: "unknown city" }, { status: 404 });

  const { lat, lng } = city.coordinates;
  const [weather, aqi] = await Promise.all([
    getWeather(lat, lng),
    getAirQuality(lat, lng),
  ]);
  const body: CityContextSnapshot = { slug, weather, aqi };
  // Une réponse incomplète (API indisponible) n'est gardée qu'une minute.
  const complete = weather !== null && aqi !== null;
  return Response.json(body, {
    headers: {
      "Cache-Control": complete
        ? "public, s-maxage=1800, stale-while-revalidate=3600"
        : "public, s-maxage=60",
    },
  });
}
