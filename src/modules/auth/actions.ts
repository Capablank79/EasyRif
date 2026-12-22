"use server";

import { APIError } from "better-auth/api";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { str } from "@/lib/action-helpers";
import { ensureDefaultOrganization } from "@/modules/organizations";
import { getAuth, registerOnUserCreated } from "@/platform/auth";
import {
  validateLogin,
  validateNewPassword,
  validateRegistration,
  validateResetRequestEmail,
  type FieldErrors,
  type ResetPasswordErrors,
} from "./validation";

registerOnUserCreated(async (db, user) => {
  await ensureDefaultOrganization(db, user.id, user.name ?? "");
});

export interface FormState {
  error?: string;
  fieldErrors?: FieldErrors;
}

export interface ResetRequestState {
  fieldErrors?: { email?: string };
  message?: string;
}

export interface ResetPasswordState {
  error?: string;
  fieldErrors?: ResetPasswordErrors;
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = validateRegistration({
    name: str(fd, "name"),
    email: str(fd, "email"),
    password: str(fd, "password"),
  });
  if (!parsed.ok) return { fieldErrors: parsed.errors };
  try {
    await getAuth().api.signUpEmail({ body: parsed.values, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) {
      // Mensaje genérico: no revela si el correo ya está registrado.
      return {
        error:
          "No se pudo crear la cuenta. Si ya tienes una, inicia sesión; de lo contrario revisa los datos.",
      };
    }
    throw e;
  }
  redirect("/panel");
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = validateLogin({ email: str(fd, "email"), password: str(fd, "password") });
  const generic = { error: "Correo o contraseña incorrectos." };
  if (!parsed) return generic;
  try {
    await getAuth().api.signInEmail({ body: parsed, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError) return generic;
    throw e;
  }
  redirect("/panel");
}

export async function logoutAction(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/iniciar-sesion");
}

const RESET_REQUEST_SENT: ResetRequestState = {
  message:
    "Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña. Revisa tu bandeja de entrada.",
};

/** Mensaje siempre genérico: no revela si el correo existe en el sistema. */
export async function requestPasswordResetAction(
  _: ResetRequestState,
  fd: FormData,
): Promise<ResetRequestState> {
  const email = validateResetRequestEmail(str(fd, "email"));
  if (!email) {
    return { fieldErrors: { email: "Escribe un correo electrónico válido." } };
  }
  try {
    await getAuth().api.requestPasswordReset({ body: { email }, headers: await headers() });
  } catch (e) {
    if (!(e instanceof APIError)) throw e;
  }
  return RESET_REQUEST_SENT;
}

export async function resetPasswordAction(
  _: ResetPasswordState,
  fd: FormData,
): Promise<ResetPasswordState> {
  const token = str(fd, "token");
  if (!token) {
    return { error: "El enlace no es válido o ya expiró. Solicita uno nuevo." };
  }
  const parsed = validateNewPassword(str(fd, "password"), str(fd, "confirmPassword"));
  if (!parsed.ok) return { fieldErrors: parsed.errors };
  try {
    await getAuth().api.resetPassword({ body: { newPassword: parsed.value, token } });
  } catch (e) {
    if (e instanceof APIError) {
      return { error: "El enlace no es válido o ya expiró. Solicita uno nuevo." };
    }
    throw e;
  }
  redirect("/iniciar-sesion?reset=ok");
}
