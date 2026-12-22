"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type MockTab = "resumen" | "links" | "sorteo";

const TABS: { id: MockTab; label: string }[] = [
  { id: "resumen", label: "Panel general" },
  { id: "links", label: "Links por alumno" },
  { id: "sorteo", label: "Sorteo y QR" },
];

const SELLERS = [
  { name: "Sofía Muñoz (Apoderada)", sold: 24, total: 25, amount: "$48.000" },
  { name: "Martín Rojas (4° Básico B)", sold: 19, total: 25, amount: "$38.000" },
  { name: "Camila Vera (Apoderada)", sold: 25, total: 25, amount: "$50.000" },
];

export function DashboardMockup() {
  const [tab, setTab] = useState<MockTab>("resumen");

  return (
    <div
      className="rounded-3xl border border-line bg-white p-4 shadow-xl shadow-navy-950/10 sm:p-5"
      aria-label="Vista previa interactiva del panel de EasyRif"
    >
      {/* Barra superior estilo navegador */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-navy-900/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-navy-900/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-lime-400" />
          <span className="ml-2 text-xs font-semibold text-navy-900">
            panel.easyrif.cl/rifas/paseo-4b
          </span>
        </div>
        <span className="rounded-full bg-lime-300/60 px-2.5 py-0.5 text-[11px] font-semibold text-navy-950">
          Rifa activa · Demo
        </span>
      </div>

      {/* Tabs interactivos */}
      <div
        role="tablist"
        aria-label="Vistas del panel"
        className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-sky-50 p-1"
      >
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                "min-h-9 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-navy-900 text-white shadow-sm"
                  : "text-navy-900 hover:bg-sky-100",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Contenido de cada tab */}
      {tab === "resumen" && (
        <div className="mt-4 space-y-4">
          <div className="flex items-start justify-between gap-3 rounded-2xl bg-sky-50 p-4">
            <div>
              <p className="text-xs font-medium text-muted">4° Básico B · Colegio Los Robles</p>
              <p className="mt-0.5 text-base font-bold text-navy-950">
                Rifa Paseo de Fin de Año
              </p>
            </div>
            <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-navy-900 shadow-xs">
              $2.000 / n°
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-line p-3">
              <p className="text-[11px] text-muted">Recaudado</p>
              <p className="mt-1 text-lg font-bold text-navy-950">$684.000</p>
            </div>
            <div className="rounded-xl border border-line p-3">
              <p className="text-[11px] text-muted">Vendidos</p>
              <p className="mt-1 text-lg font-bold text-navy-950">342 / 400</p>
            </div>
            <div className="rounded-xl border border-line p-3">
              <p className="text-[11px] text-muted">Avance</p>
              <p className="mt-1 text-lg font-bold text-navy-700">85,5%</p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-navy-900">
              <span>Progreso de talonarios</span>
              <span>58 disponibles</span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-sky-100">
              <div className="h-full w-[85%] rounded-full bg-lime-400" />
            </div>
          </div>
        </div>
      )}

      {tab === "links" && (
        <div className="mt-4 space-y-2.5">
          <p className="text-xs text-muted">
            Cada alumno o apoderado recibe su enlace único para compartir por WhatsApp:
          </p>
          {SELLERS.map((s) => (
            <div
              key={s.name}
              className="flex items-center justify-between gap-2 rounded-xl border border-line bg-sky-50/50 px-3 py-2.5"
            >
              <div>
                <p className="text-xs font-semibold text-navy-950">{s.name}</p>
                <p className="text-[11px] text-muted">
                  {s.sold} de {s.total} números vendidos
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-navy-900">{s.amount}</p>
                <span className="inline-block rounded bg-lime-300/70 px-1.5 py-0.5 text-[10px] font-semibold text-navy-950">
                  Link activo
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "sorteo" && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-2xl bg-navy-900 p-4 text-white">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-sky-200">
                1° Premio · Bicicleta Aro 26
              </p>
              <p className="mt-1 text-xl font-bold text-lime-400">
                Talonario #08 · N° 147
              </p>
              <p className="mt-0.5 text-xs text-sky-100">
                Comprador verificado · Ticket con QR único
              </p>
            </div>
            {/* QR SVG decorativo */}
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white p-1.5"
              aria-hidden="true"
            >
              <svg viewBox="0 0 36 36" className="h-full w-full text-navy-950">
                <rect x="2" y="2" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <rect x="5" y="5" width="4" height="4" fill="currentColor" />
                <rect x="24" y="2" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <rect x="27" y="5" width="4" height="4" fill="currentColor" />
                <rect x="2" y="24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <rect x="5" y="27" width="4" height="4" fill="currentColor" />
                <rect x="16" y="4" width="4" height="4" fill="currentColor" />
                <rect x="16" y="12" width="4" height="8" fill="currentColor" />
                <rect x="4" y="16" width="8" height="4" fill="currentColor" />
                <rect x="24" y="16" width="8" height="4" fill="currentColor" />
                <rect x="16" y="24" width="6" height="4" fill="currentColor" />
                <rect x="26" y="24" width="6" height="8" fill="currentColor" />
              </svg>
            </div>
          </div>
          <p className="text-xs text-muted">
            Al escanear el QR en la entrega del premio, el sistema confirma autenticidad y
            marca el canje para evitar duplicados.
          </p>
        </div>
      )}
    </div>
  );
}
