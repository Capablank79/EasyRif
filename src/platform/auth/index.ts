import "server-only";
import { hash, verify } from "@node-rs/argon2";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@/lib/auth-validation";
import { getBetterAuthSecret, resolvePublicBaseUrl } from "@/lib/env";
import { recordAuditEvent } from "@/platform/audit";
import { getDb } from "@/platform/db/client";
import {
  authAccounts,
  authSessions,
  authVerifications,
  users,
} from "@/platform/db/schema";
import { sendMail } from "@/platform/mail";

/** Argon2id (algoritmo 2) con parámetros OWASP: 19 MiB, 2 iteraciones, 1 hilo. */
const ARGON2 = { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export type UserCreatedHook = (
  db: ReturnType<typeof getDb>,
  user: { id: string; name?: string | null },
) => Promise<void>;

let onUserCreatedHook: UserCreatedHook | undefined;

/** Registra el hook post-creación de usuario (p. ej. aprovisionamiento de organización). */
export function registerOnUserCreated(hook: UserCreatedHook): void {
  onUserCreatedHook = hook;
}

function create() {
  const db = getDb();
  const isProd = process.env.NODE_ENV === "production";
  return betterAuth({
    appName: "EasyRif",
    baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
    secret: getBetterAuthSecret(),
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: users,
        session: authSessions,
        account: authAccounts,
        verification: authVerifications,
      },
    }),
    user: { fields: { name: "displayName" } },
    advanced: {
      database: { generateId: "uuid" },
      useSecureCookies: isProd,
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: isProd },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      // Sin proveedor de correo real aún no hay verificación de correo (ver docs).
      requireEmailVerification: false,
      password: {
        hash: (password) => hash(password, ARGON2),
        verify: ({ hash: stored, password }) => verify(stored, password),
      },
      // El enlace apunta a nuestra propia página, no al callback redirigido de Better Auth.
      resetPasswordTokenExpiresIn: 60 * 30,
      sendResetPassword: async ({ user, token }) => {
        const url = `${resolvePublicBaseUrl()}/restablecer-contrasena?token=${token}`;
        try {
          await sendMail({
            to: user.email,
            subject: "Recupera tu contraseña — EasyRif",
            text:
              `Recibimos una solicitud para restablecer la contraseña de tu cuenta EasyRif.\n\n` +
              `Para crear una nueva contraseña, abre este enlace (válido por 30 minutos):\n${url}\n\n` +
              `Si no fuiste tú, ignora este mensaje: tu contraseña actual sigue siendo válida.`,
          });
        } catch (e) {
          console.error("No se pudo enviar el correo de recuperación de contraseña", e);
        }
        await recordAuditEvent(db, {
          organizationId: null,
          actorId: user.id,
          entityType: "user",
          entityId: user.id,
          action: "auth.password_reset_requested",
          metadata: {},
        });
      },
      onPasswordReset: async ({ user }) => {
        await recordAuditEvent(db, {
          organizationId: null,
          actorId: user.id,
          entityType: "user",
          entityId: user.id,
          action: "auth.password_reset_completed",
          metadata: {},
        });
      },
    },
    rateLimit: { enabled: true, window: 60, max: 30 },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            await onUserCreatedHook?.(db, user);
          },
        },
      },
    },
    plugins: [nextCookies()],
  });
}

let cached: ReturnType<typeof create> | undefined;

/** Instancia perezosa: requiere DATABASE_URL y BETTER_AUTH_SECRET. */
export function getAuth() {
  cached ??= create();
  return cached;
}
