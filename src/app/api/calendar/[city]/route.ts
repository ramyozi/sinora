import type { NextRequest } from "next/server";
import { isLocale, type Locale } from "@/i18n/config";
import { getAllEvents, getEventsByCity } from "@/data/events";
import { getAllCities, getCityBySlug } from "@/data/cities";
import { buildEventFeed } from "@/lib/calendar-feed";
import { SITE_URL } from "@/lib/site";

const NAME: Record<Locale, { all: string; city: string }> = {
  fr: { all: "Sinora : événements en Chine", city: "Sinora : {city}" },
  en: { all: "Sinora: events in China", city: "Sinora: {city}" },
  zh: { all: "Sinora：中国节庆活动", city: "Sinora：{city}" },
};

/** Date du jour à Shanghai, où ont lieu les événements. */
function todayInChina(): string {
  return new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
}

// Flux d'abonnement : /api/calendar/pekin?lang=fr, ou /api/calendar/all pour
// toute la Chine. Mis en cache un jour par le CDN.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ city: string }> },
) {
  const { city } = await params;
  const lang = request.nextUrl.searchParams.get("lang") ?? "fr";
  const locale: Locale = isLocale(lang) ? lang : "fr";
  const slug = city.replace(/\.ics$/, "");

  const target = slug === "all" ? null : getCityBySlug(slug);
  if (slug !== "all" && !target) {
    return new Response("Ville inconnue", { status: 404 });
  }

  const names = new Map(getAllCities().map((c) => [c.slug, c.name[locale]]));
  const body = buildEventFeed({
    name: target
      ? NAME[locale].city.replace("{city}", target.name[locale])
      : NAME[locale].all,
    events: target ? getEventsByCity(target.slug) : getAllEvents(),
    locale,
    today: todayInChina(),
    siteUrl: SITE_URL,
    cityName: (s) => names.get(s) ?? s,
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="sinora-${slug}.ics"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
