import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { fetchJson, HttpError } = await import("./fetch-json");

function respond(status: number, body: unknown = {}) {
  return new Response(JSON.stringify(body), { status });
}

describe("fetchJson", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("ne réessaie pas une erreur client", async () => {
    const fetchMock = vi.fn().mockResolvedValue(respond(404));
    vi.stubGlobal("fetch", fetchMock);
    const error = await fetchJson("https://exemple.test/a", {
      retries: 2,
    }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpError);
    expect((error as InstanceType<typeof HttpError>).status).toBe(404);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("réessaie une erreur serveur puis renvoie la réponse", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(respond(503))
      .mockResolvedValueOnce(respond(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      fetchJson<{ ok: boolean }>("https://exemple.test/b", { retries: 1 }),
    ).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
