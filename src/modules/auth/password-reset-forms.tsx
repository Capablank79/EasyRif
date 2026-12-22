"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  requestPasswordResetAction,
  resetPasswordAction,
  type ResetPasswordState,
  type ResetRequestState,
} from "./actions";
import { Field, fieldInputClass } from "./auth-form";
import { MIN_PASSWORD_LENGTH } from "./validation";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<ResetRequestState, FormData>(
    requestPasswordResetAction,
    {},
  );
  return (
    <Card className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-bold text-navy-900">Recuperar contraseña</h1>
      {state.message ? (
        <p role="status" className="mt-4 rounded-xl bg-sky-50 p-3 text-sm text-navy-900">
          {state.message}
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-navy-700">
            Escribe el correo de tu cuenta y te enviaremos un enlace para crear una
            contraseña nueva.
          </p>
          <form action={action} className="mt-5 space-y-4" noValidate>
            <Field
              label="Correo electrónico"
              name="email"
              type="email"
              autoComplete="email"
              error={state.fieldErrors?.email}
            />
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Enviando…" : "Enviar enlace"}
            </Button>
          </form>
        </>
      )}
      <p className="mt-4 text-sm text-navy-700">
        <Link href="/iniciar-sesion" className="font-semibold text-navy-900 underline">
          Volver a iniciar sesión
        </Link>
      </p>
    </Card>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<ResetPasswordState, FormData>(
    resetPasswordAction,
    {},
  );
  return (
    <Card className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-bold text-navy-900">Crear nueva contraseña</h1>
      <form action={action} className="mt-5 space-y-4" noValidate>
        {state.error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {state.error}
          </p>
        )}
        <input type="hidden" name="token" value={token} />
        <Field
          label="Nueva contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          error={state.fieldErrors?.password}
          hint={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres.`}
        />
        <div>
          <label htmlFor="confirmPassword" className="text-sm font-medium text-navy-900">
            Confirma la nueva contraseña
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            className={fieldInputClass}
          />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Guardando…" : "Guardar contraseña"}
        </Button>
      </form>
    </Card>
  );
}
