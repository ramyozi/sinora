import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

const { getWeatherMany, getWeather } = await import("./weather");
const { getAirQualityMany } = await import("./air-quality");

function forecast(temp: number) {
  return {
    current: {
      time: "2027-07-14T10:00",
      temperature_2m: temp,
      weather_code: 1,
      wind_speed_10m: 5,
      is_day: 1,
    },
    daily: {
      time: ["2027-07-14"],
      temperature_2m_max: [temp + 3],
      temperature_2m_min: [temp - 5],
      weather_code: [1],
      precipitation_sum: [0],
    },
  };
}

describe("Open-Meteo groupé", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("un seul appel pour plusieurs villes, résultats dans l'ordre", async () => {
    const fetchMock = vi.fn(async (input: string) => {
      const url = new URL(input);
      expect(url.searchParams.get("latitude")).toBe("39.9,31.2");
      return new Response(JSON.stringify([forecast(30), forecast(33)]));
    });
    vi.stubGlobal("fetch", fetchMock);
    const [beijing, shanghai] = await getWeatherMany([
      { lat: 39.9, lng: 116.4 },
      { lat: 31.2, lng: 121.5 },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(beijing?.current.temperature).toBe(30);
    expect(shanghai?.daily[0]?.tempMax).toBe(36);
  });

  it("accepte la réponse objet d'un point unique", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(forecast(12)))),
    );
    expect((await getWeather(39.9, 116.4))?.current.temperature).toBe(12);
  });

  it("renvoie null pour chaque point en cas d'erreur", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 429 })),
    );
    expect(
      await getAirQualityMany([
        { lat: 1, lng: 2 },
        { lat: 3, lng: 4 },
      ]),
    ).toEqual([null, null]);
  });
});
