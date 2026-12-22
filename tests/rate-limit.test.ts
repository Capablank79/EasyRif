import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkRateLimit,
  clearInMemoryRateLimitBuckets,
  extractClientIp,
  rateLimit,
} from "@/modules/reservations/rate-limit";

describe("rate-limit y extracción segura de IP", () => {
  afterEach(() => {
    clearInMemoryRateLimitBuckets();
    vi.restoreAllMocks();
  });

  describe("extractClientIp", () => {
    it("prioriza cf-connecting-ip sobre x-real-ip y x-forwarded-for", () => {
      const h = new Headers({
        "cf-connecting-ip": "198.51.100.10",
        "x-real-ip": "198.51.100.20",
        "x-forwarded-for": "1.1.1.1, 198.51.100.30",
      });
      expect(extractClientIp(h)).toBe("198.51.100.10");
    });

    it("prioriza x-real-ip sobre x-forwarded-for", () => {
      const h = new Headers({
        "x-real-ip": "198.51.100.20",
        "x-forwarded-for": "9.9.9.9, 198.51.100.30",
      });
      expect(extractClientIp(h)).toBe("198.51.100.20");
    });

    it("en x-forwarded-for no confía en el primer valor falsificable y usa el salto confiable desde la derecha", () => {
      const h = new Headers({
        "x-forwarded-for": "9.9.9.9, 203.0.113.5",
      });
      expect(extractClientIp(h, {})).toBe("203.0.113.5");
      expect(extractClientIp(h, { RATE_LIMIT_TRUSTED_PROXIES: "2" })).toBe("9.9.9.9");
    });

    it("devuelve 'local' si no hay cabeceras de IP válidas y sanea caracteres inválidos", () => {
      expect(extractClientIp(new Headers())).toBe("local");
      expect(extractClientIp(new Headers({ "x-real-ip": "   " }))).toBe("local");
      const dirty = new Headers({ "x-real-ip": "203.0.113.7; drop table" });
      expect(extractClientIp(dirty)).toBe("203.0.113.7droptable");
    });
  });

  describe("rateLimit en memoria", () => {
    it("permite hasta el límite en la ventana y reinicia al vencer", () => {
      const t0 = 1_000_000;
      expect(rateLimit("k1", 2, 60_000, t0)).toBe(true);
      expect(rateLimit("k1", 2, 60_000, t0 + 100)).toBe(true);
      expect(rateLimit("k1", 2, 60_000, t0 + 200)).toBe(false);
      expect(rateLimit("k1", 2, 60_000, t0 + 60_000)).toBe(true);
    });
  });

  describe("checkRateLimit distribuido (Upstash REST + fallback)", () => {
    it("usa el Map en memoria si faltan las variables de Upstash", async () => {
      const t0 = 2_000_000;
      expect(await checkRateLimit("mem-key", 1, 10_000, { now: t0, env: {} })).toBe(true);
      expect(await checkRateLimit("mem-key", 1, 10_000, { now: t0 + 10, env: {} })).toBe(false);
    });

    it("consulta Upstash /pipeline cuando está configurado", async () => {
      const fetchMock = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(
          new Response(JSON.stringify([{ result: 1 }, { result: 1 }]), { status: 200 }),
        )
        .mockResolvedValueOnce(
          new Response(JSON.stringify([{ result: 3 }, { result: 1 }]), { status: 200 }),
        );

      const env = {
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io/",
        UPSTASH_REDIS_REST_TOKEN: "secret-token",
      };

      expect(await checkRateLimit("api:1.2.3.4", 2, 60_000, { now: 60_000, env, fetchImpl: fetchMock })).toBe(true);
      expect(await checkRateLimit("api:1.2.3.4", 2, 60_000, { now: 60_000, env, fetchImpl: fetchMock })).toBe(false);

      expect(fetchMock).toHaveBeenCalledTimes(2);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("https://example.upstash.io/pipeline");
      expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer secret-token");
    });

    it("hace fallback limpio a memoria si Upstash falla o responde error HTTP", async () => {
      const fetchErr = vi.fn<typeof fetch>().mockRejectedValue(new Error("network down"));
      const env = {
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
        UPSTASH_REDIS_REST_TOKEN: "secret-token",
      };
      const t0 = 3_000_000;
      expect(await checkRateLimit("fb-key", 1, 60_000, { now: t0, env, fetchImpl: fetchErr })).toBe(true);
      expect(await checkRateLimit("fb-key", 1, 60_000, { now: t0 + 1, env, fetchImpl: fetchErr })).toBe(false);
    });
  });
});
