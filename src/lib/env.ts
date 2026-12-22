/**
 * Lectura y validación centralizada de variables de entorno (solo servidor salvo
 * `NEXT_PUBLIC_APP_URL`).
 */

/** Indica si `DATABASE_URL` está definida (solo servidor). No prueba la conexión. */
export function isDatabaseConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return Boolean(env.DATABASE_URL);
}

export class PublicUrlError extends Error {}

const LOCAL_HOST =
  /^(localhost|.*\.localhost|.*\.local|.*\.internal|0\.0\.0\.0|127\.\d+\.\d+\.\d+|\[?::1?\]?|\[::ffff:.*\])$/i;

/**
 * URL pública base para enlaces y QR. Sale solo de la configuración (nunca de cabeceras HTTP).
 * En producción exige https y un host público; fuera de producción admite localhost.
 */
export function resolvePublicBaseUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  const production = env.NODE_ENV === "production";
  const raw =
    (env.NEXT_PUBLIC_APP_URL ?? "").trim() ||
    (production ? "" : (env.BETTER_AUTH_URL ?? "").trim() || "http://localhost:3000");
  if (!raw) throw new PublicUrlError("NEXT_PUBLIC_APP_URL no esta configurada");
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new PublicUrlError("NEXT_PUBLIC_APP_URL no es una URL valida");
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") {
    throw new PublicUrlError("NEXT_PUBLIC_APP_URL debe ser http(s)");
  }
  if (u.username || u.password) {
    throw new PublicUrlError("NEXT_PUBLIC_APP_URL no admite credenciales");
  }
  if (production) {
    if (u.protocol !== "https:") {
      throw new PublicUrlError("En produccion NEXT_PUBLIC_APP_URL debe usar https");
    }
    if (LOCAL_HOST.test(u.hostname) || !u.hostname.includes(".")) {
      throw new PublicUrlError("En produccion NEXT_PUBLIC_APP_URL no puede ser local");
    }
  }
  return u.origin;
}

const DEV_FALLBACK_AUTH_SECRET = "dev-only-better-auth-secret-change-in-production";

/** Secreto principal de Better Auth. Obligatorio en producción; con default seguro en dev/test. */
export function getBetterAuthSecret(
  env: Record<string, string | undefined> = process.env,
): string {
  const secret = env.BETTER_AUTH_SECRET?.trim();
  if (secret) return secret;
  if (env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_SECRET no esta configurado");
  }
  return DEV_FALLBACK_AUTH_SECRET;
}

/**
 * Secreto para derivar enlaces de responsables (`SELLER_TOKEN_SECRET`).
 * En dev/test hace fallback a `BETTER_AUTH_SECRET` si no está definido.
 */
export function getSellerTokenSecret(
  env: Record<string, string | undefined> = process.env,
): string {
  const secret = env.SELLER_TOKEN_SECRET?.trim();
  if (secret) return secret;
  if (env.NODE_ENV === "production") {
    throw new Error("SELLER_TOKEN_SECRET no esta configurado");
  }
  return getBetterAuthSecret(env);
}

/**
 * Secreto para códigos de verificación de comprobantes (`RECEIPT_VERIFICATION_SECRET`).
 * En dev/test hace fallback a `BETTER_AUTH_SECRET` si no está definido.
 */
export function getReceiptVerificationSecret(
  env: Record<string, string | undefined> = process.env,
): string {
  const secret = env.RECEIPT_VERIFICATION_SECRET?.trim();
  if (secret) return secret;
  if (env.NODE_ENV === "production") {
    throw new Error("RECEIPT_VERIFICATION_SECRET no esta configurado");
  }
  return getBetterAuthSecret(env);
}

export const DEFAULT_TIME_ZONE = "America/Santiago";

/** La programación comercial de rifas se interpreta siempre en horario de Santiago. */
export function getAppTimeZone(
  _env: Record<string, string | undefined> = process.env,
): string {
  void _env;
  return DEFAULT_TIME_ZONE;
}

const RAFFLE_MAX_NUMBERS_HARD_CAP = 100_000;
const RAFFLE_MAX_NUMBERS_DEFAULT = 10_000;

/** Límite técnico configurable de números por rifa, con tope duro. */
export function getMaxRaffleNumbers(
  env: Record<string, string | undefined> = process.env,
): number {
  const n = Number(env.RAFFLE_MAX_NUMBERS);
  if (Number.isInteger(n) && n >= 1) return Math.min(n, RAFFLE_MAX_NUMBERS_HARD_CAP);
  return RAFFLE_MAX_NUMBERS_DEFAULT;
}

export interface BookletLimits {
  maxBooklets: number;
  maxPerBooklet: number;
}

export const MAX_NUMBERS_PER_BOOKLET = 9_999;

/** Límites técnicos (no comerciales) configurables por entorno para talonarios, con tope duro. */
export function getBookletLimits(
  env: Record<string, string | undefined> = process.env,
): BookletLimits {
  const read = (v: string | undefined, d: number, hard: number) => {
    const n = Number(v);
    return Number.isInteger(n) && n >= 1 ? Math.min(n, hard) : d;
  };
  return {
    maxBooklets: read(env.RAFFLE_MAX_BOOKLETS, 500, 2_000),
    maxPerBooklet: read(env.RAFFLE_MAX_NUMBERS_PER_BOOKLET, 200, MAX_NUMBERS_PER_BOOKLET),
  };
}
