import Link from "next/link";
import { Container } from "@/components/ui/container";

const FOOTER_LINKS = [
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/#planes", label: "Planes y simulador" },
  { href: "/registro", label: "Crear cuenta" },
  { href: "/iniciar-sesion", label: "Iniciar sesión" },
  { href: "/estado", label: "Estado del sistema" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-navy-900 text-white">
      <Container className="py-10 text-sm">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div className="max-w-md">
            <p className="text-base font-bold tracking-tight">
              Easy<span className="ml-0.5 rounded bg-lime-400 px-1 text-navy-950">Rif</span>
            </p>
            <p className="mt-2 text-sky-100">
              Plataforma digital para organizar rifas escolares, de cursos o independientes.
            </p>
            <p className="mt-2 text-xs text-sky-200">
              Etapa beta/demo: no se procesan pagos ni se realizan sorteos reales en este
              entorno.
            </p>
          </div>

          <nav aria-label="Pie de página" className="flex flex-wrap gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sky-100 transition-colors hover:text-lime-300"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </Container>
    </footer>
  );
}
