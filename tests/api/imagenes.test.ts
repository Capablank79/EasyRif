import { beforeEach, describe, expect, it, vi } from "vitest";

const getDbMock = vi.fn();
const canViewImageMock = vi.fn();
const getSessionUserMock = vi.fn();
const storageGetMock = vi.fn();

vi.mock("@/platform/db/client", () => ({
  getDb: () => getDbMock(),
}));

vi.mock("@/modules/raffles/images", () => ({
  canViewImage: (...args: unknown[]) => canViewImageMock(...args),
}));

vi.mock("@/modules/auth/session", () => ({
  getSessionUser: () => getSessionUserMock(),
}));

vi.mock("@/modules/storage/provider", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/modules/storage/provider")>();
  return {
    ...actual,
    getStorage: () => ({
      put: vi.fn(),
      get: (...args: unknown[]) => storageGetMock(...args),
      delete: vi.fn(),
    }),
  };
});

import { GET } from "@/app/api/imagenes/[key]/route";

const VALID_KEY = "11111111-2222-3333-4444-555555555555";

describe("API /api/imagenes/[key]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getDbMock.mockReturnValue({ id: "fake-db" });
  });

  it("rechaza claves inválidas con 404 y no-store", async () => {
    const res = await GET(new Request("http://localhost:3000/api/imagenes/no-uuid"), {
      params: Promise.resolve({ key: "../secret" }),
    });
    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(canViewImageMock).not.toHaveBeenCalled();
  });

  it("sirve imagen pública con caché pública y cabeceras de seguridad", async () => {
    const bytes = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    canViewImageMock.mockResolvedValueOnce(true);
    storageGetMock.mockResolvedValueOnce({ data: bytes, contentType: "image/png" });

    const res = await GET(new Request(`http://localhost:3000/api/imagenes/${VALID_KEY}`), {
      params: Promise.resolve({ key: VALID_KEY }),
    });

    expect(res.status).toBe(200);
    expect(getSessionUserMock).not.toHaveBeenCalled();
    expect(res.headers.get("Content-Type")).toBe("image/png");
    expect(res.headers.get("Content-Length")).toBe(String(bytes.length));
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res.headers.get("Content-Security-Policy")).toBe("default-src 'none'");
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=3600, stale-while-revalidate=86400");
    expect(Buffer.from(await res.arrayBuffer())).toEqual(bytes);
  });

  it("devuelve 404 para imagen privada sin sesión", async () => {
    canViewImageMock.mockResolvedValueOnce(false);
    getSessionUserMock.mockResolvedValueOnce(null);

    const res = await GET(new Request(`http://localhost:3000/api/imagenes/${VALID_KEY}`), {
      params: Promise.resolve({ key: VALID_KEY }),
    });

    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(storageGetMock).not.toHaveBeenCalled();
  });

  it("devuelve 404 para imagen privada con usuario sin permisos", async () => {
    canViewImageMock.mockResolvedValueOnce(false).mockResolvedValueOnce(false);
    getSessionUserMock.mockResolvedValueOnce({ id: "user-1" });

    const res = await GET(new Request(`http://localhost:3000/api/imagenes/${VALID_KEY}`), {
      params: Promise.resolve({ key: VALID_KEY }),
    });

    expect(res.status).toBe(404);
    expect(canViewImageMock).toHaveBeenNthCalledWith(2, { id: "fake-db" }, VALID_KEY, "user-1");
    expect(storageGetMock).not.toHaveBeenCalled();
  });

  it("sirve imagen privada con Cache-Control private, no-store al usuario autorizado", async () => {
    const bytes = Buffer.from([0xff, 0xd8, 0xff]);
    canViewImageMock.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    getSessionUserMock.mockResolvedValueOnce({ id: "user-owner" });
    storageGetMock.mockResolvedValueOnce({ data: bytes, contentType: "image/jpeg" });

    const res = await GET(new Request(`http://localhost:3000/api/imagenes/${VALID_KEY}`), {
      params: Promise.resolve({ key: VALID_KEY }),
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/jpeg");
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res.headers.get("Content-Security-Policy")).toBe("default-src 'none'");
  });

  it("devuelve 404 si el archivo no existe en almacenamiento", async () => {
    canViewImageMock.mockResolvedValueOnce(true);
    storageGetMock.mockResolvedValueOnce(null);

    const res = await GET(new Request(`http://localhost:3000/api/imagenes/${VALID_KEY}`), {
      params: Promise.resolve({ key: VALID_KEY }),
    });

    expect(res.status).toBe(404);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
