import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ForgotPasswordForm } from "@/modules/auth/password-reset-forms";
import { getSessionUser } from "@/modules/auth/session";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { title: "Recuperar contraseña" };
export const dynamic = "force-dynamic";

export default async function Page() {
  if (await getSessionUser()) redirect("/panel");
  return (
    <Container className="py-10">
      <ForgotPasswordForm />
    </Container>
  );
}
