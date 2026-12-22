"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type PlanId = "gratis" | "curso" | "colegio";

interface PlanInfo {
  id: PlanId;
  name: string;
  tagline: string;
  priceLabel: string;
  limitLabel: string;
  ctaLabel: string;
  ctaHref: string;
  featured?: boolean;
  coreFeatures: string[];
  advancedFeatures: string[];
}

const PLANS: PlanInfo[] = [
  {
    id: "gratis",
    name: "Plan Gratuito",
    tagline: "Ideal para probar la plataforma o hacer una rifa pequeña.",
    priceLabel: "$0",
    limitLabel: "Hasta 30 números",
    ctaLabel: "Probar gratis",
    ctaHref: "/registro",
    coreFeatures: [
      "Hasta 30 números",
      "1 rifa activa",
      "Pago manual por transferencia",
      "Link único de venta",
      "Sin tarjeta de crédito",
    ],
    advancedFeatures: [
      "Comprobante digital para compradores",
      "Panel básico de seguimiento",
      "Sorteo automático desde el panel",
    ],
  },
  {
    id: "curso",
    name: "Plan Curso",
    tagline: "Pensado para cursos, centros de padres y agrupaciones.",
    priceLabel: "Por rifa o temporada",
    limitLabel: "Hasta 1.000 números por rifa",
    ctaLabel: "Elegir Plan Curso",
    ctaHref: "/registro",
    featured: true,
    coreFeatures: [
      "Hasta 1.000 números por rifa",
      "Links por alumno o apoderado",
      "Carga de alumnos desde Excel",
      "Sorteo automático y QR",
      "Panel con ventas individuales",
    ],
    advancedFeatures: [
      "Talonarios digitales organizados",
      "Validación QR al canjear premios",
      "Descarga de comprobantes en PDF",
    ],
  },
  {
    id: "colegio",
    name: "Plan Colegio",
    tagline: "Para establecimientos completos con múltiples cursos.",
    priceLabel: "A medida",
    limitLabel: "Rifas ilimitadas y simultáneas",
    ctaLabel: "Solicitar demo Colegio",
    ctaHref: "/registro",
    coreFeatures: [
      "Rifas ilimitadas y simultáneas",
      "Panel por curso y alumno",
      "Carga masiva de datos",
      "Soporte prioritario",
      "Facturación institucional",
    ],
    advancedFeatures: [
      "Separación por organización y roles",
      "Reportes consolidados de recaudación",
      "Acompañamiento en puesta en marcha",
    ],
  },
];

function formatClp(value: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function PlansSimulator() {
  const [ticketCount, setTicketCount] = useState(300);
  const [ticketPrice, setTicketPrice] = useState(2000);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const estimatedTotal = ticketCount * ticketPrice;
  const recommendedPlan: PlanId =
    ticketCount <= 30 ? "gratis" : ticketCount <= 1000 ? "curso" : "colegio";

  return (
    <div className="space-y-8">
      {/* Simulador interactivo de ingresos */}
      <div className="rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div>
              <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-navy-900">
                Simulador interactivo de recaudación
              </span>
              <h3 className="mt-2 text-xl font-bold text-navy-950">
                Calcula cuánto puedes recaudar con tu rifa
              </h3>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm font-semibold text-navy-900">
                <label htmlFor="sim-tickets">Números a vender</label>
                <span className="rounded-lg bg-sky-50 px-2.5 py-1 font-mono text-navy-950">
                  {ticketCount.toLocaleString("es-CL")} números
                </span>
              </div>
              <input
                id="sim-tickets"
                type="range"
                min={20}
                max={2000}
                step={10}
                value={ticketCount}
                onChange={(e) => setTicketCount(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-navy-900"
              />
              <div className="mt-1 flex justify-between text-xs text-muted">
                <span>20</span>
                <span>500</span>
                <span>1.000</span>
                <span>2.000</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm font-semibold text-navy-900">
                <label htmlFor="sim-price">Valor por número</label>
                <span className="rounded-lg bg-sky-50 px-2.5 py-1 font-mono text-navy-950">
                  {formatClp(ticketPrice)}
                </span>
              </div>
              <input
                id="sim-price"
                type="range"
                min={500}
                max={10000}
                step={500}
                value={ticketPrice}
                onChange={(e) => setTicketPrice(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-navy-900"
              />
              <div className="mt-1 flex justify-between text-xs text-muted">
                <span>$500</span>
                <span>$2.500</span>
                <span>$5.000</span>
                <span>$10.000</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-navy-900 p-6 text-white lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              Recaudación bruta estimada
            </p>
            <p className="mt-2 text-3xl font-bold text-lime-400 sm:text-4xl">
              {formatClp(estimatedTotal)}
            </p>
            <p className="mt-2 text-sm text-sky-100">
              Con {ticketCount.toLocaleString("es-CL")} números a{" "}
              {formatClp(ticketPrice)} cada uno.
            </p>
            <div className="mt-4 rounded-xl bg-white/10 p-3 text-xs text-sky-100">
              Plan sugerido según tu meta:{" "}
              <strong className="text-lime-300">
                {PLANS.find((p) => p.id === recommendedPlan)?.name}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Toggle de comparación */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Compara los planes o cambia el detalle para ver funciones operativas incluidas.
        </p>
        <div
          role="group"
          aria-label="Nivel de detalle de los planes"
          className="inline-flex rounded-xl border border-line bg-white p-1"
        >
          <button
            type="button"
            aria-pressed={!showAdvanced}
            onClick={() => setShowAdvanced(false)}
            className={cn(
              "min-h-9 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              !showAdvanced ? "bg-navy-900 text-white" : "text-navy-900 hover:bg-sky-50",
            )}
          >
            Resumen principal
          </button>
          <button
            type="button"
            aria-pressed={showAdvanced}
            onClick={() => setShowAdvanced(true)}
            className={cn(
              "min-h-9 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              showAdvanced ? "bg-navy-900 text-white" : "text-navy-900 hover:bg-sky-50",
            )}
          >
            Ver detalle completo
          </button>
        </div>
      </div>

      {/* Tarjetas de planes */}
      <div className="grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isRecommended = recommendedPlan === plan.id;
          const features = showAdvanced
            ? [...plan.coreFeatures, ...plan.advancedFeatures]
            : plan.coreFeatures;

          return (
            <article
              key={plan.id}
              className={cn(
                "flex flex-col justify-between rounded-3xl border bg-white p-6 transition-shadow",
                plan.featured
                  ? "border-navy-900 shadow-lg shadow-navy-950/10"
                  : "border-line shadow-sm",
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-bold text-navy-950">{plan.name}</h3>
                  {isRecommended && (
                    <span className="rounded-full bg-lime-400 px-2.5 py-0.5 text-xs font-bold text-navy-950">
                      Sugerido
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-muted">{plan.tagline}</p>

                <div className="mt-4 rounded-2xl bg-sky-50 p-3.5">
                  <p className="text-lg font-bold text-navy-950">{plan.priceLabel}</p>
                  <p className="text-xs font-medium text-navy-700">{plan.limitLabel}</p>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-navy-900">
                  {features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime-300/70 text-xs font-bold text-navy-950">
                        ✓
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-2">
                <ButtonLink
                  href={plan.ctaHref}
                  variant={plan.featured ? "primary" : "secondary"}
                  className="w-full"
                >
                  {plan.ctaLabel}
                </ButtonLink>
              </div>
            </article>
          );
        })}
      </div>

      <p className="text-center text-xs text-muted">
        Nota de transparencia: EasyRif se encuentra en etapa de validación y demo. Puedes crear
        tu cuenta, configurar rifas y probar el flujo completo sin cobros ni sorteos reales.
      </p>
    </div>
  );
}
