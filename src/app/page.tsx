import { DashboardMockup } from "@/components/landing/dashboard-mockup";
import { PlansSimulator } from "@/components/landing/plans-simulator";
import { WorkflowShowcase } from "@/components/landing/workflow-showcase";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

const HERO_BENEFITS = [
  { label: "Crea rifas en minutos", icon: "ticket" },
  { label: "Links personalizados por vendedor", icon: "link" },
  { label: "Pago seguro con QR", icon: "qr" },
  { label: "Sorteo automático, sin errores", icon: "spark" },
] as const;

const PAIN_POINTS = [
  {
    title: "Planillas con errores y confusión",
    text: "Números repetidos, talonarios perdidos y horas cuadrando transferencias a mano.",
  },
  {
    title: "No hay control de ventas por alumno",
    text: "Sin saber quién vendió qué, cuándo entregó el dinero o cuántos números quedan libres.",
  },
  {
    title: "Sorteos lentos y ganadores discutibles",
    text: "Papelitos doblados en una bolsa que generan dudas y dificultan entregar los premios.",
  },
];

const THREE_STEPS = [
  {
    step: "1",
    title: "Crea tu rifa",
    text: "Carga imagen, premios, valor del número y tu lista de alumnos o vendedores en minutos.",
  },
  {
    step: "2",
    title: "Comparte para vender",
    text: "Cada vendedor recibe su link automático para compartir por WhatsApp con seguimiento en vivo.",
  },
  {
    step: "3",
    title: "Sortea sin errores",
    text: "Ejecuta el sorteo automático desde el panel, genera el QR del ganador y valida el canje seguro.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Pasamos de perseguir talonarios de papel en el chat del curso a ver en tiempo real cuánto llevaba cada apoderado.",
    author: "Carolina Méndez",
    role: "Apoderada y tesorera de curso (caso piloto)",
  },
  {
    quote:
      "Cargar el Excel del curso tomó dos minutos y cada familia tuvo su propio enlace para vender desde el celular.",
    author: "Rodrigo Salinas",
    role: "Profesor jefe de enseñanza básica (caso piloto)",
  },
  {
    quote:
      "Tener la validación por QR al entregar los premios nos dio total tranquilidad frente a toda la comunidad escolar.",
    author: "Patricia Fuentes",
    role: "Coordinadora de centro de padres (caso piloto)",
  },
];

function BenefitIcon({ icon }: { icon: (typeof HERO_BENEFITS)[number]["icon"] }) {
  switch (icon) {
    case "ticket":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 1 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 1 0 0-4V8Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M10 9v6" stroke="currentColor" strokeWidth="1.8" strokeDasharray="2 2" />
        </svg>
      );
    case "link":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.9 5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M14 11a5 5 0 0 0-7.07 0L4.81 13.1a5 5 0 1 0 7.07 7.07L13.1 19"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case "qr":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.8" />
          <rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.8" />
          <rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.8" />
          <path d="M14 14h2v2h-2zM18 14h2v6h-6v-2" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case "spark":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export default function HomePage() {
  return (
    <>
      {/* 1. Hero Section */}
      <section className="bg-gradient-to-b from-sky-100 via-sky-50 to-white">
        <Container className="py-12 sm:py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1 text-xs font-semibold text-navy-900 shadow-xs">
                <span className="h-2 w-2 rounded-full bg-lime-400" />
                Plataforma digital · Etapa beta/demo abierta
              </span>

              <h1 className="mt-4 text-4xl font-bold tracking-tight text-navy-950 sm:text-5xl">
                Organiza rifas sin planillas ni sobres
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-navy-900">
                EasyRif te permite crear, vender y sortear rifas digitales en minutos. Para
                colegios, cursos o usuarios independientes.
              </p>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {HERO_BENEFITS.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2.5 rounded-xl border border-line bg-white/90 px-3.5 py-2.5 text-sm font-medium text-navy-950"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-navy-900">
                      <BenefitIcon icon={item.icon} />
                    </span>
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/registro">Crear mi rifa gratis</ButtonLink>
                <ButtonLink href="/iniciar-sesion" variant="ghost">
                  Ingresar a mi panel
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-6">
              <DashboardMockup />
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Sección de Dolor (Antes) */}
      <section className="bg-white">
        <Container className="py-14 sm:py-16">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
              El problema de siempre
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-950">
              ¿Aún haces rifas con papel, sobres o planillas?
            </h2>
          </div>

          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {PAIN_POINTS.map((pain) => (
              <li key={pain.title}>
                <Card className="h-full border-line bg-sky-50/40">
                  <span
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-sm font-bold text-lime-400"
                    aria-hidden="true"
                  >
                    ✕
                  </span>
                  <h3 className="mt-3 text-base font-bold text-navy-950">{pain.title}</h3>
                  <p className="mt-2 text-sm text-muted">{pain.text}</p>
                </Card>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-2xl border border-line bg-sky-100/70 p-5 sm:p-6">
            <p className="text-sm font-medium text-navy-950 sm:text-base">
              <strong className="font-bold">Mito común:</strong> pensar que usar tecnología es
              difícil o caro. Con EasyRif, cualquiera puede organizar una rifa ordenada en
              minutos y sin conocimientos técnicos.
            </p>
          </div>
        </Container>
      </section>

      {/* 3. Sección Resultado Deseado (Después) */}
      <section className="bg-sky-50">
        <Container className="py-14 sm:py-16">
          <div className="mb-8 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
              Flujo completo de punta a punta
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-950">
              Así se ve una rifa bien hecha
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Explora cada etapa del recorrido, desde la creación de premios hasta la entrega
              validada con QR.
            </p>
          </div>

          <WorkflowShowcase />
        </Container>
      </section>

      {/* 4. ¿Cómo funciona EasyRif? */}
      <section id="como-funciona" className="bg-white">
        <Container className="py-14 sm:py-16">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
              ¿Cómo funciona EasyRif?
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-950">
              Todo en 3 pasos
            </h2>
          </div>

          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {THREE_STEPS.map((item) => (
              <li
                key={item.step}
                className="relative rounded-3xl border border-line bg-white p-6 shadow-sm"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-base font-bold text-navy-950">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-navy-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 5. Planes Interactivos */}
      <section id="planes" className="bg-sky-50">
        <Container className="py-14 sm:py-16">
          <div className="mb-8 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
              Planes y simulador
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-950">
              Elige el plan ideal para ti
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Simula tu recaudación estimada y compara lo que incluye cada plan según el tamaño
              de tu rifa.
            </p>
          </div>

          <PlansSimulator />
        </Container>
      </section>

      {/* 6. Testimonio del Fundador + Validación Social */}
      <section className="bg-white">
        <Container className="py-14 sm:py-16">
          <div className="rounded-3xl bg-navy-900 p-7 text-white sm:p-10">
            <p className="text-xs font-bold uppercase tracking-wider text-lime-400">
              Por qué creamos EasyRif
            </p>
            <blockquote className="mt-3 max-w-3xl text-xl font-semibold leading-snug sm:text-2xl">
              “EasyRif nació del caos de organizar rifas escolares. Hoy lo hacemos fácil,
              rápido y sin errores.”
            </blockquote>
            <p className="mt-3 text-sm text-sky-200">Equipo fundador de EasyRif</p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <Card key={item.author} className="flex h-full flex-col justify-between">
                <p className="text-sm leading-relaxed text-navy-900">“{item.quote}”</p>
                <div className="mt-4 border-t border-line pt-3">
                  <p className="text-sm font-bold text-navy-950">{item.author}</p>
                  <p className="text-xs text-muted">{item.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* 7. CTA Final */}
      <section className="bg-sky-100">
        <Container className="py-14 text-center sm:py-16">
          <h2 className="text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
            ¿Listo para tu primera rifa?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-navy-900">
            Crea tu rifa gratis, genera tus links y comienza a vender sin planillas ni sobres.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/registro">Crear mi rifa ahora</ButtonLink>
            <ButtonLink href="/iniciar-sesion" variant="ghost">
              Ingresar a mi cuenta
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
