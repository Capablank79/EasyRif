"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

export default function PanelError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("panel_error", error.digest ?? error.message);
  }, [error]);

  return (
    <Container className="py-12">
      <Card role="alert" className="mx-auto max-w-xl space-y-4">
        <h1 className="text-2xl font-bold text-navy-950">No pudimos cargar el panel</h1>
        <p className="text-sm text-muted">
          Ocurrió un problema temporal al consultar los datos de tu organización. Puedes volver a intentarlo ahora.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button onClick={() => reset()}>Reintentar</Button>
          <ButtonLink href="/" variant="ghost">
            Volver al inicio
          </ButtonLink>
        </div>
      </Card>
    </Container>
  );
}
