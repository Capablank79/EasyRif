import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { ResetPasswordForm } from "@/modules/auth/password-reset-forms";
import { getSessionUser } from "@/modules/auth/session";

export const metadata: Metadata = { title: "Restablecer contraseña" };
export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await getSessionUser()) redirect("/panel");
  const { token: rawToken } = await searchParams;
  const token = typeof rawToken === "string" ? rawToken : "";
  return (
    <Container className="py-10">
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <Card className="mx-auto w-full max-w-md">
          <h1 className="text-2xl font-bold text-navy-900">Enlace no válido</h1>
          <p className="mt-2 text-sm text-navy-700">
            Falta el código de restablecimiento. Solicita un nuevo enlace desde la página
            de recuperación de contraseña.
          </p>
        </Card>
      )}
    </Container>
  );
}
