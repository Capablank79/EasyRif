import { beforeEach, describe, expect, it, vi } from "vitest";

const checkRateLimitMock = vi.fn();
const extractClientIpMock = vi.fn();
const resolvePublicBaseUrlMock = vi.fn();
const getReceiptDataMock = vi.fn();
const buildReceiptPdfMock = vi.fn();
const publicReferenceMock = vi.fn();
const getDbMock = vi.fn();

vi.mock("@/modules/reservations/rate-limit", () => ({
  checkRateLimit: (...args: unknown[]) => checkRateLimitMock(...args),
  extractClientIp: (...args: unknown[]) => extractClientIpMock(...args),
}));

vi.mock("@/modules/receipts/base-url", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/modules/receipts/base-url")>();
  return {
    ...actual,
    resolvePublicBaseUrl: () => resolvePublicBaseUrlMock(),
  };
});

vi.mock("@/modules/receipts/service", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/modules/receipts/service")>();
  return {
    ...actual,
    getReceiptData: (...args: unknown[]) => getReceiptDataMock(...args),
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

import { PublicUrlError } from "@/modules/receipts/base-url";
import { ReceiptError } from "@/modules/receipts/service";
import { GET } from "@/app/api/comprobante/[token]/route";

describe("API /api/comprobante/[token]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    extractClientIpMock.mockReturnValue("203.0.113.10");
    checkRateLimitMock.mockResolvedValue(true);
    resolvePublicBaseUrlMock.mockReturnValue("https://easyrif.example");
    getDbMock.mockReturnValue({ id: "fake-db" });
    publicReferenceMock.mockReturnValue("REF-001");
  });

  it("devuelve 429 con cabeceras de seguridad cuando excede el rate limit", async () => {
    checkRateLimitMock.mockResolvedValueOnce(false);

    const res = await GET(new Request("http://localhost:3000/api/comprobante/tok"), {
      params: Promise.resolve({ token: "tok" }),
    });

    expect(res.status).toBe(429);
    expect(checkRateLimitMock).toHaveBeenCalledWith("pdf:203.0.113.10", 30, 60_000);
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res.headers.get("Referrer-Policy")).toBe("no-referrer");
  });

  it("descarga PDF como attachment por defecto y inline con ?ver=1", async () => {
    const pdfBytes = Buffer.from("%PDF-1.4\n", "utf8");
    getReceiptDataMock.mockResolvedValue({ orderId: "order-1" });
    buildReceiptPdfMock.mockResolvedValue(pdfBytes);

    const resDownload = await GET(new Request("http://localhost:3000/api/comprobante/tok-123"), {
      params: Promise.resolve({ token: "tok-123" }),
    });
    expect(resDownload.status).toBe(200);
    expect(resDownload.headers.get("Content-Type")).toBe("application/pdf");
    expect(resDownload.headers.get("Content-Length")).toBe(String(pdfBytes.length));
    expect(resDownload.headers.get("Content-Disposition")).toBe('attachment; filename="comprobante-demo-REF-001.pdf"');
    expect(resDownload.headers.get("Cache-Control")).toBe("private, no-store");

    const resInline = await GET(new Request("http://localhost:3000/api/comprobante/tok-123?ver=1"), {
      params: Promise.resolve({ token: "tok-123" }),
    });
    expect(resInline.status).toBe(200);
    expect(resInline.headers.get("Content-Disposition")).toBe('inline; filename="comprobante-demo-REF-001.pdf"');
  });

  it("mapea ReceiptError not_found a 404 y otros ReceiptError a 422", async () => {
    getReceiptDataMock.mockRejectedValueOnce(new ReceiptError("not_found", "No encontrado"));
    const res404 = await GET(new Request("http://localhost:3000/api/comprobante/missing"), {
      params: Promise.resolve({ token: "missing" }),
    });
    expect(res404.status).toBe(404);
    expect(res404.headers.get("Cache-Control")).toBe("private, no-store");

    getReceiptDataMock.mockRejectedValueOnce(new ReceiptError("too_many_numbers", "Demasiados números"));
    const res422 = await GET(new Request("http://localhost:3000/api/comprobante/expired"), {
      params: Promise.resolve({ token: "expired" }),
    });
    expect(res422.status).toBe(422);
    expect(res422.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("devuelve 503 ante PublicUrlError y 500 ante errores inesperados", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      resolvePublicBaseUrlMock.mockImplementationOnce(() => {
        throw new PublicUrlError("missing_url");
      });
      const res503 = await GET(new Request("http://localhost:3000/api/comprobante/tok"), {
        params: Promise.resolve({ token: "tok" }),
      });
      expect(res503.status).toBe(503);

      getReceiptDataMock.mockRejectedValueOnce(new Error("boom"));
      const res500 = await GET(new Request("http://localhost:3000/api/comprobante/tok"), {
        params: Promise.resolve({ token: "tok" }),
      });
      expect(res500.status).toBe(500);
    } finally {
      errSpy.mockRestore();
    }
  });
});
