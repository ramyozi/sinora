import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadCityContext, resetCityContext } from "./store";

describe("contexte des villes à la demande", () => {
  beforeEach(() => resetCityContext());

  it("ne demande chaque ville qu'une fois", async () => {
    const fetcher = vi.fn(
      async () =>
        new Response(
          JSON.stringify({ slug: "pekin", weather: null, aqi: null }),
        ),
    );
    await loadCityContext("pekin", fetcher as unknown as typeof fetch);
    await loadCityContext("pekin", fetcher as unknown as typeof fetch);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith("/api/city-context/pekin");
  });

  it("redemande une ville après un échec", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 500 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ slug: "xian", weather: null, aqi: null }),
        ),
      );
    await loadCityContext("xian", fetcher as unknown as typeof fetch);
    await loadCityContext("xian", fetcher as unknown as typeof fetch);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
