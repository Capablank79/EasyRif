import { beforeEach, describe, expect, it, vi } from "vitest";

const checkRateLimitMock = vi.fn();
const extractClientIpMock = vi.fn();
const getPublicRaffleWithIdMock = vi.fn();
const getSellerPortalMock = vi.fn();
const listPublicNumbersMock = vi.fn();
const getPublicCountsMock = vi.fn();
const listBookletSummariesMock = vi.fn();
const getDbMock = vi.fn();

vi.mock("@/modules/reservations/rate-limit", () => ({
  checkRateLimit: (...args: unknown[]) => checkRateLimitMock(...args),
  extractClientIp: (...args: unknown[]) => extractClientIpMock(...args),
}));

vi.mock("@/modules/raffles/service", () => ({
  getPublicRaffleWithId: (...args: unknown[]) => getPublicRaffleWithIdMock(...args),
}));

vi.mock("@/modules/campaigns/service", () => ({
  getSellerPortal: (...args: unknown[]) => getSellerPortalMock(...args),
}));

vi.mock("@/modules/reservations/service", () => ({
  listPublicNumbers: (...args: unknown[]) => listPublicNumbersMock(...args),
  getPublicCounts: (...args: unknown[]) => getPublicCountsMock(...args),
  listBookletSummaries: (...args: unknown[]) => listBookletSummariesMock(...args),
}));

vi.mock("@/platform/db/client", () => ({
  getDb: () => getDbMock(),
}));

import { GET } from "@/app/api/rifas/[slug]/numeros/route";

describe("API /api/rifas/[slug]/numeros", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    extractClientIpMock.mockReturnValue("198.51.100.5");
    checkRateLimitMock.mockResolvedValue(true);
    getDbMock.mockReturnValue({ id: "fake-db" });
    listPublicNumbersMock.mockResolvedValue({ items: [{ number: "001", status: "available" }], total: 1, page: 1, pageSize: 100 });
    getPublicCountsMock.mockResolvedValue({ total: 1, available: 1, reserved: 0, simulatedSold: 0, sold: 0 });
    listBookletSummariesMock.mockResolvedValue([
      { folio: 1, total: 10, available: 10 },
      { folio: 3, total: 10, available: 8 },
      { folio: 5, total: 10, available: 10 },
    ]);
  });

  it("devuelve 429 cuando excede el rate limit", async () => {
    checkRateLimitMock.mockResolvedValueOnce(false);

    const res = await GET(new Request("http://localhost:3000/api/rifas/demo/numeros"), {
      params: Promise.resolve({ slug: "demo" }),
    });

    expect(res.status).toBe(429);
    expect(checkRateLimitMock).toHaveBeenCalledWith("numeros:198.51.100.5", 120, 60_000);
  });

  it("devuelve 404 si la rifa no existe", async () => {
    getPublicRaffleWithIdMock.mockResolvedValueOnce(null);

    const res = await GET(new Request("http://localhost:3000/api/rifas/inexistente/numeros"), {
      params: Promise.resolve({ slug: "inexistente" }),
    });

    expect(res.status).toBe(404);
  });

  it("lista números de rifa individual con no-store y normaliza filtros inválidos", async () => {
    const closesAt = "2026-12-31T23:59:00.000Z";
    getPublicRaffleWithIdMock.mockResolvedValueOnce({
      id: "raf-1",
      slug: "rifa-demo",
      numberingMode: "individual",
      salesClosesAt: closesAt,
    });

    const res = await GET(
      new Request("http://localhost:3000/api/rifas/rifa-demo/numeros?filter=invalido&q=00&page=2&pageSize=50"),
      { params: Promise.resolve({ slug: "rifa-demo" }) },
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(listPublicNumbersMock).toHaveBeenCalledWith(
      { id: "fake-db" },
      "raf-1",
      { q: "00", filter: "all", page: 2, pageSize: 50, folio: null },
    );
    expect(listBookletSummariesMock).not.toHaveBeenCalled();
    const body = await res.json();
    expect(body.booklets).toBeNull();
    expect(body.salesClosesAt).toBe(closesAt);
  });

  it("en modo responsable valida pertenencia a la rifa y filtra talonarios asignados", async () => {
    getPublicRaffleWithIdMock.mockResolvedValue({
      id: "raf-2",
      slug: "rifa-talonarios",
      numberingMode: "booklets",
      salesClosesAt: null,
    });

    // Token de otra rifa -> 404
    getSellerPortalMock.mockResolvedValueOnce({
      raffle: { slug: "otra-rifa" },
      folios: [{ folio: 3 }],
    });
    const resOther = await GET(
      new Request("http://localhost:3000/api/rifas/rifa-talonarios/numeros?seller=tok"),
      { params: Promise.resolve({ slug: "rifa-talonarios" }) },
    );
    expect(resOther.status).toBe(404);

    // Responsable sin talonarios -> 404
    getSellerPortalMock.mockResolvedValueOnce({
      raffle: { slug: "rifa-talonarios" },
      folios: [],
    });
    const resEmpty = await GET(
      new Request("http://localhost:3000/api/rifas/rifa-talonarios/numeros?seller=tok"),
      { params: Promise.resolve({ slug: "rifa-talonarios" }) },
    );
    expect(resEmpty.status).toBe(404);

    // Responsable con folios [3, 5] y folio pedido no permitido (1) -> fuerza folio 3 y filtra booklets
    getSellerPortalMock.mockResolvedValueOnce({
      raffle: { slug: "rifa-talonarios" },
      folios: [{ folio: 3 }, { folio: 5 }],
    });
    const resOk = await GET(
      new Request("http://localhost:3000/api/rifas/rifa-talonarios/numeros?seller=tok&folio=1"),
      { params: Promise.resolve({ slug: "rifa-talonarios" }) },
    );
    expect(resOk.status).toBe(200);
    expect(listPublicNumbersMock).toHaveBeenCalledWith(
      { id: "fake-db" },
      "raf-2",
      expect.objectContaining({ folio: 3 }),
    );
    expect(getPublicCountsMock).toHaveBeenCalledWith({ id: "fake-db" }, "raf-2", 3);
    const body = await resOk.json();
    expect(body.booklets.map((b: { folio: number }) => b.folio)).toEqual([3, 5]);
  });
});
