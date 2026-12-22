import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getSessionCookieMock = vi.fn();

vi.mock("better-auth/cookies", () => ({
  getSessionCookie: (...args: unknown[]) => getSessionCookieMock(...args),
}));

import { config, proxy } from "@/proxy";

describe("proxy", () => {
  beforeEach(() => {
    getSessionCookieMock.mockReset();
  });

  it("expone el matcher para rutas del panel", () => {
    expect(config.matcher).toEqual(["/panel/:path*"]);
  });

  it("redirige a /iniciar-sesion cuando falta cookie de sesión en /panel", () => {
    getSessionCookieMock.mockReturnValue(null);
    const req = new NextRequest("http://localhost:3000/panel/rifas?tab=ventas");
    const res = proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/iniciar-sesion");
  });

  it("permite continuar cuando existe cookie de sesión en /panel", () => {
    getSessionCookieMock.mockReturnValue("session-cookie-value");
    const req = new NextRequest("http://localhost:3000/panel/rifas");
    const res = proxy(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("no redirige rutas públicas aunque no haya cookie de sesión", () => {
    getSessionCookieMock.mockReturnValue(null);
    const req = new NextRequest("http://localhost:3000/r/mi-rifa");
    const res = proxy(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });
});
