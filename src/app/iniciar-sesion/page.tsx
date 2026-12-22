import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/modules/auth/auth-form";
import { getSessionUser } from "@/modules/auth/session";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { title: "Iniciar sesión" };
export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await getSessionUser()) redirect("/panel");
  const { reset } = await searchParams;
  return (
    <Container className="py-10">
      {reset === "ok" && (
        <p
          role="status"
          className="mx-auto mb-4 max-w-md rounded-xl bg-sky-50 p-3 text-sm text-navy-900"
        >
          Tu contraseña fue actualizada. Ya puedes iniciar sesión con ella.
        </p>
      )}
      <AuthForm mode="login" />
    </Container>
  );
}
