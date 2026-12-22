import { Container } from "@/components/ui/container";

export default function RifaPublicaLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Cargando rifa">
      <span className="sr-only">Cargando información de la rifa…</span>
      <div className="bg-lime-400/70 py-2" aria-hidden="true">
        <Container className="flex justify-center">
          <div className="h-5 w-64 animate-pulse rounded bg-navy-950/15" />
        </Container>
      </div>

      <section className="bg-navy-900 text-white" aria-hidden="true">
        <Container className="grid gap-6 py-8 md:grid-cols-[1fr_420px] md:items-center">
          <div className="space-y-3">
            <div className="h-6 w-28 animate-pulse rounded-full bg-navy-700" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-navy-700" />
            <div className="h-5 w-1/2 animate-pulse rounded bg-navy-700" />
            <div className="h-16 w-full animate-pulse rounded bg-navy-700" />
            <div className="h-11 w-48 animate-pulse rounded-xl bg-navy-700" />
          </div>
          <div className="aspect-video w-full animate-pulse rounded-2xl bg-navy-700" />
        </Container>
      </section>

      <Container className="space-y-4 py-8" aria-hidden="true">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-16 animate-pulse rounded-xl border border-line bg-sky-50" />
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
          {Array.from({ length: 24 }).map((_, idx) => (
            <div key={idx} className="min-h-11 animate-pulse rounded-lg border border-line bg-sky-50" />
          ))}
        </div>
      </Container>
    </div>
  );
}
