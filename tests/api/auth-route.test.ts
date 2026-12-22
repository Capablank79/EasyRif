import { beforeEach, describe, expect, it, vi } from "vitest";

const getAuthMock = vi.fn();
const handlerGetMock = vi.fn();
const handlerPostMock = vi.fn();
const toNextJsHandlerMock = vi.fn((auth: unknown) => {
  void auth;
  return {
    GET: handlerGetMock,
    POST: handlerPostMock,
  };
});

vi.mock("@/platform/auth", () => ({
  getAuth: () => getAuthMock(),
  registerOnUserCreated: vi.fn(),
}));

vi.mock("better-auth/next-js", () => ({
  toNextJsHandler: (auth: unknown) => toNextJsHandlerMock(auth),
}));

import { GET, POST } from "@/app/api/auth/[...all]/route";

describe("API /api/auth/[...all]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getAuthMock.mockReturnValue({ id: "fake-auth" });
  });

  it("delega GET a toNextJsHandler(getAuth()).GET", async () => {
    const expected = new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
    handlerGetMock.mockResolvedValue(expected);
    const req = new Request("http://localhost:3000/api/auth/get-session", { method: "GET" });

    const res = await GET(req);

    expect(getAuthMock).toHaveBeenCalledTimes(1);
    expect(toNextJsHandlerMock).toHaveBeenCalledWith({ id: "fake-auth" });
    expect(handlerGetMock).toHaveBeenCalledWith(req);
    expect(res).toBe(expected);
    expect(res.status).toBe(200);
  });

  it("delega POST a toNextJsHandler(getAuth()).POST", async () => {
    const expected = new Response(JSON.stringify({ error: "unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
    handlerPostMock.mockResolvedValue(expected);
    const req = new Request("http://localhost:3000/api/auth/sign-in/email", {
      method: "POST",
      body: JSON.stringify({ email: "a@b.cl", password: "secret" }),
    });

    const res = await POST(req);

    expect(getAuthMock).toHaveBeenCalledTimes(1);
    expect(handlerPostMock).toHaveBeenCalledWith(req);
    expect(res).toBe(expected);
    expect(res.status).toBe(401);
  });
});
