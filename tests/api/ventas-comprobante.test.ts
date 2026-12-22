import { beforeEach, describe, expect, it, vi } from "vitest";

const checkRateLimitMock = vi.fn();
const extractClientIpMock = vi.fn();
const getSessionUserMock = vi.fn();
const getExistingSalesReceiptMock = vi.fn();
const resolvePublicBaseUrlMock = vi.fn();
const buildReceiptPdfMock = vi.fn();
const publicReferenceMock = vi.fn();
const getDbMock = vi.fn();

vi.mock("@/modules/reservations/rate-limit", () => ({
  checkRateLimit: (...args: unknown[]) => checkRateLimitMock(...args),
  extractClientIp: (...args: unknown[]) => extractClientIpMock(...args),
}));

vi.mock("@/modules/auth/session", () => ({
  getSessionUser: () => getSessionUserMock(),
}));

vi.mock("@/modules/orders/sales-service", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/modules/orders/sales-service")>();
  return {
    ...actual,
    getExistingSalesReceipt: (...args: unknown[]) => getExistingSalesReceiptMock(...args),
  };
});

vi.mock("@/modules/receipts/base-url", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/modules/receipts/base-url")>();
  return {
    ...actual,
    resolvePublicBaseUrl: () => resolvePublicBaseUrlMock(),
  };
});

vi.mock("@/modules/receipts/pdf", () => ({
  buildReceiptPdf: (...args: unknown[]) => buildReceiptPdfMock(...args),
}));

vi.mock("@/modules/receipts/verification", () => ({
  publicReference: (...args: unknown[]) => publicReferenceMock(...args),
}));

vi.mock("@/platform/db/client", () => ({
  getDb: () => getDbMock(),
}));

import { AuthorizationError } from "@/modules/organizations/permissions";
import { SalesError } from "@/modules/orders/sales-service";
import { PublicUrlError } from "@/modules/receipts/base-url";
import { GET } from "@/app/panel/rifas/[id]/ventas/[orderId]/comprobante/route";

const RAFFLE_ID = "11111111-1111-4111-8111-111111111111";
const ORDER_ID = "22222222-2222-4222-8222-222222222222";

describe("API /panel/rifas/[id]/ventas/[orderId]/comprobante", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    extractClientIpMock.mockReturnValue("192.0.2.44");
    checkRateLimitMock.mockResolvedValue(true);
    getSessionUserMock.mockResolvedValue({ id: "user-1" });
    resolvePublicBaseUrlMock.mockReturnValue("https://easyrif.example");
    getDbMock.mockReturnValue({ id: "fake-db" });
    publicReferenceMock.mockReturnValue("REF-PANEL-1");
  });

  it("devuelve 429 con cabeceras de seguridad cuando excede el rate limit", async () => {
    checkRateLimitMock.mockResolvedValueOnce(false);

    const res = await GET(new Request("http://localhost:3000/panel/rifas/1/ventas/2/comprobante"), {
      params: Promise.resolve({ id: RAFFLE_ID, orderId: ORDER_ID }),
    });

    expect(res.status).toBe(429);
    expect(checkRateLimitMock).toHaveBeenCalledWith("panel-receipt:192.0.2.44", 30, 60_000);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("devuelve 404 si id u orderId no son UUID válidos", async () => {
    const res = await GET(new Request("http://localhost:3000/panel/rifas/bad/ventas/bad/comprobante"), {
      params: Promise.resolve({ id: "no-uuid", orderId: ORDER_ID }),
    });

    expect(res.status).toBe(404);
    expect(getSessionUserMock).not.toHaveBeenCalled();
  });

  it("devuelve 401 si no hay usuario autenticado", async () => {
    getSessionUserMock.mockResolvedValueOnce(null);

    const res = await GET(new Request("http://localhost:3000/panel/rifas/1/ventas/2/comprobante"), {
      params: Promise.resolve({ id: RAFFLE_ID, orderId: ORDER_ID }),
    });

    expect(res.status).toBe(401);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("devuelve el PDF con cabeceras de seguridad y attachment para usuario autorizado", async () => {
    const pdfBytes = Buffer.from("%PDF-1.4\n", "utf8");
    getExistingSalesReceiptMock.mockResolvedValueOnce({ orderId: ORDER_ID });
    buildReceiptPdfMock.mockResolvedValueOnce(pdfBytes);

    const res = await GET(new Request("http://localhost:3000/panel/rifas/1/ventas/2/comprobante"), {
      params: Promise.resolve({ id: RAFFLE_ID, orderId: ORDER_ID }),
    });

    expect(res.status).toBe(200);
    expect(getExistingSalesReceiptMock).toHaveBeenCalledWith({ id: "fake-db" }, "user-1", RAFFLE_ID, ORDER_ID);
    expect(res.headers.get("Content-Type")).toBe("application/pdf");
    expect(res.headers.get("Content-Disposition")).toBe('attachment; filename="comprobante-demo-REF-PANEL-1.pdf"');
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res.headers.get("Referrer-Policy")).toBe("no-referrer");
  });

  it("oculta errores de autorización o dominio como 404 y mapea PublicUrlError a 503", async () => {
    getExistingSalesReceiptMock.mockRejectedValueOnce(new AuthorizationError("raffle:read"));
    const resAuth = await GET(new Request("http://localhost:3000/panel/rifas/1/ventas/2/comprobante"), {
      params: Promise.resolve({ id: RAFFLE_ID, orderId: ORDER_ID }),
    });
    expect(resAuth.status).toBe(404);

    getExistingSalesReceiptMock.mockRejectedValueOnce(new SalesError("not_found", "No encontrado"));
    const resSales = await GET(new Request("http://localhost:3000/panel/rifas/1/ventas/2/comprobante"), {
      params: Promise.resolve({ id: RAFFLE_ID, orderId: ORDER_ID }),
    });
    expect(resSales.status).toBe(404);

    resolvePublicBaseUrlMock.mockImplementationOnce(() => {
      throw new PublicUrlError("invalid");
    });
    const res503 = await GET(new Request("http://localhost:3000/panel/rifas/1/ventas/2/comprobante"), {
      params: Promise.resolve({ id: RAFFLE_ID, orderId: ORDER_ID }),
    });
    expect(res503.status).toBe(503);
  });
});
