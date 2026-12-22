import { Container } from "@/components/ui/container";

export default function PanelLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Cargando panel">
      <span className="sr-only">Cargando tu panel…</span>
      <section className="bg-navy-900 text-white" aria-hidden="true">
        <Container className="py-8">
          <div className="h-4 w-32 animate-pulse rounded bg-navy-700" />
          <div className="mt-2 h-8 w-56 animate-pulse rounded bg-navy-700" />
          <div className="mt-3 flex gap-2">
            <div className="h-6 w-24 animate-pulse rounded-full bg-navy-700" />
            <div className="h-6 w-36 animate-pulse rounded-full bg-navy-700" />
          </div>
        </Container>
      </section>

      <Container className="space-y-6 py-6" aria-hidden="true">
        <div className="flex gap-2">
          <div className="h-11 w-24 animate-pulse rounded-xl bg-sky-100" />
          <div className="h-11 w-24 animate-pulse rounded-xl bg-sky-100" />
          <div className="h-11 w-28 animate-pulse rounded-xl bg-sky-100" />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-24 animate-pulse rounded-2xl border border-line bg-white p-5 shadow-sm">
              <div className="h-4 w-20 rounded bg-sky-100" />
              <div className="mt-3 h-8 w-14 rounded bg-sky-100" />
            </div>
          ))}
        </div>

        <div className="h-36 animate-pulse rounded-2xl border border-line bg-white p-5 shadow-sm">
          <div className="h-5 w-40 rounded bg-sky-100" />
          <div className="mt-3 h-4 w-72 max-w-full rounded bg-sky-50" />
          <div className="mt-5 h-11 w-40 rounded-xl bg-sky-100" />
        </div>
      </Container>
    </div>
  );
}
