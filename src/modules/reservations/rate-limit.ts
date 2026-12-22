/**
 * Limitador de tasa (ventana fija) para endpoints publicos.
 * Soporta almacen distribuido via Upstash Redis REST (`UPSTASH_REDIS_REST_URL` y
 * `UPSTASH_REDIS_REST_TOKEN`) con fallback limpio a Map en memoria en desarrollo/tests.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  if (buckets.size > 5000) for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  b.count += 1;
  return b.count <= limit;
}

export interface ClientIpOptions {
  trustedProxies?: number;
}

function sanitizeIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/[^\w.:-]/g, "").slice(0, 64);
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Extrae la IP del cliente de forma segura priorizando cabeceras de proxy confiable
 * (`cf-connecting-ip`, `x-real-ip`) y tomando el salto confiable desde la derecha en
 * `x-forwarded-for` para evitar falsificacion por el cliente en el primer valor.
 */
export function extractClientIp(
  headers: Pick<Headers, "get">,
  env: Record<string, string | undefined> = process.env,
  opts?: ClientIpOptions,
): string {
  const cfIp = sanitizeIp(headers.get("cf-connecting-ip"));
  if (cfIp) return cfIp;

  const realIp = sanitizeIp(headers.get("x-real-ip"));
  if (realIp) return realIp;

  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((p) => sanitizeIp(p)).filter((p): p is string => p !== null);
    if (parts.length > 0) {
      const rawHops = opts?.trustedProxies ?? Number(env.RATE_LIMIT_TRUSTED_PROXIES ?? "1");
      const hops = Number.isInteger(rawHops) && rawHops >= 1 ? rawHops : 1;
      const idx = Math.max(0, parts.length - hops);
      return parts[idx];
    }
  }

  return "local";
}

export interface RateLimitOptions {
  now?: number;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

/**
 * Verifica el limite de tasa usando Upstash Redis REST si esta configurado,
 * o el almacen en memoria en caso contrario o ante fallo de red.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  opts: RateLimitOptions = {},
): Promise<boolean> {
  const now = opts.now ?? Date.now();
  const env = opts.env ?? process.env;
  const url = (env.UPSTASH_REDIS_REST_URL ?? "").trim().replace(/\/+$/, "");
  const token = (env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();

  if (!url || !token) {
    return rateLimit(key, limit, windowMs, now);
  }

  const windowBucket = Math.floor(now / windowMs);
  const redisKey = `rl:${key}:${windowBucket}`;
  const fetchFn = opts.fetchImpl ?? fetch;

  try {
    const res = await fetchFn(`${url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["PEXPIRE", redisKey, windowMs],
      ]),
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) {
      return rateLimit(key, limit, windowMs, now);
    }
    const data = (await res.json()) as Array<{ result?: unknown; error?: string }>;
    const count = Number(data?.[0]?.result);
    if (!Number.isFinite(count) || count < 1) {
      return rateLimit(key, limit, windowMs, now);
    }
    return count <= limit;
  } catch {
    return rateLimit(key, limit, windowMs, now);
  }
}

export function clearInMemoryRateLimitBuckets(): void {
  buckets.clear();
}
