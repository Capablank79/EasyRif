"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const STEPS = [
  {
    number: "01",
    title: "Subes tus premios y configuras precio y cantidad",
    detail:
      "Define nombre de la rifa, fecha del sorteo, premios con foto, valor por número y cantidad de talonarios en un solo formulario.",
    badge: "Configuración inicial",
    previewTitle: "Rifa configurada",
    previewItems: ["3 premios cargados", "400 números ($2.000 c/u)", "16 talonarios de 25"],
  },
  {
    number: "02",
    title: "Cargas alumnos o vendedores desde Excel",
    detail:
      "Importa tu planilla de alumnos o apoderados en segundos. También puedes agregar vendedores manualmente si es una rifa independiente.",
    badge: "Carga masiva",
    previewTitle: "Listado importado",
    previewItems: ["28 apoderados vinculados", "0 números duplicados", "Asignación automática"],
  },
  {
    number: "03",
    title: "El sistema genera links de venta personalizados",
    detail:
      "Cada responsable recibe su enlace único para vender. Todas las ventas quedan asociadas automáticamente a su talonario.",
    badge: "Trazabilidad",
    previewTitle: "Links listos",
    previewItems: ["easyrif.cl/v/sofia-4b", "easyrif.cl/v/martin-4b", "Seguimiento en vivo"],
  },
  {
    number: "04",
    title: "Cada apoderado comparte su link por WhatsApp",
    detail:
      "Sin entregar talonarios de papel ni cobrar efectivo puerta a puerta. Compartir toma un toque desde el teléfono.",
    badge: "Distribución simple",
    previewTitle: "Compartido en segundos",
    previewItems: ["Mensaje listo para WhatsApp", "Vista móvil optimizada", "Sin apps adicionales"],
  },
  {
    number: "05",
    title: "Compradores eligen número, pagan y reciben QR",
    detail:
      "El comprador escoge sus números disponibles, registra sus datos y recibe un comprobante digital con código QR verificable.",
    badge: "Experiencia comprador",
    previewTitle: "Comprobante emitido",
    previewItems: ["Números #042 y #043", "Reserva y validación", "Ticket PDF + QR"],
  },
  {
    number: "06",
    title: "Sorteo automático y canje con validación QR",
    detail:
      "Ejecuta el sorteo aleatorio desde el panel, publica los ganadores y valida el QR al momento de entregar cada premio.",
    badge: "Cierre transparente",
    previewTitle: "Entrega verificada",
    previewItems: ["Acta de sorteo digital", "Código QR único", "Canje sin discusiones"],
  },
];

export function WorkflowShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = STEPS[activeIndex];

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7">
        {STEPS.map((step, index) => {
          const isSelected = index === activeIndex;
          return (
            <button
              key={step.number}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-pressed={isSelected}
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all",
                isSelected
                  ? "border-navy-900 bg-navy-900 text-white shadow-md"
                  : "border-line bg-white text-navy-900 hover:border-navy-700/40 hover:bg-sky-50",
              )}
            >
              <span
                className={cn(
                  "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                  isSelected ? "bg-lime-400 text-navy-950" : "bg-sky-100 text-navy-900",
                )}
              >
                {step.number}
              </span>
              <span className="text-sm font-semibold leading-snug">{step.title}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl border border-line bg-white p-6 shadow-sm lg:col-span-5">
        <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-navy-900">
          Paso {active.number} · {active.badge}
        </span>
        <h3 className="mt-3 text-xl font-bold text-navy-950">{active.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{active.detail}</p>

        <div className="mt-5 rounded-2xl border border-line bg-sky-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-navy-700">
            {active.previewTitle}
          </p>
          <ul className="mt-3 space-y-2">
            {active.previewItems.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-navy-950">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime-400 text-xs font-bold text-navy-950">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
