"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { confirmSimulatedPurchaseAction, type ConfirmSimulationState } from "./actions";

export function SimulationConfirmation({ token, slug }: { token: string; slug: string }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [state, action, pending] = useActionState<ConfirmSimulationState, FormData>(async (previous, formData) => {
    const result = await confirmSimulatedPurchaseAction(previous, formData);
    setConfirmOpen(false);
    if (result.ok) router.refresh();
    return result;
  }, {});
  return (
    <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3">
      <p className="text-sm font-semibold text-amber-950">SIMULACIÓN — SIN VALIDEZ</p>
      <p className="text-sm text-navy-900">Registra una compra y un pago ficticios para practicar el recorrido. No cobra, no confirma una venta y no extiende el tiempo de reserva.</p>
      {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm font-semibold text-navy-900">{state.ok}</p>}
      <button
        type="button"
        disabled={pending}
        onClick={() => setConfirmOpen(true)}
        className="min-h-11 w-full rounded-xl bg-navy-900 px-4 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto"
      >
        {pending ? "Registrando simulación…" : "Simular compra y pago"}
      </button>
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sim-confirm-title"
          aria-describedby="sim-confirm-desc"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4"
          onKeyDown={(e) => {
            if (e.key === "Escape" && !pending) setConfirmOpen(false);
          }}
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-white p-6 shadow-xl">
            <h3 id="sim-confirm-title" className="text-lg font-semibold text-navy-950">
              Confirmar simulación
            </h3>
            <p id="sim-confirm-desc" className="text-sm text-navy-900">
              Se registrará una compra y un pago ficticios. El pedido seguirá como reserva demo y no habrá cobro. ¿Deseas continuar?
            </p>
            <form action={action} className="flex flex-wrap justify-end gap-2">
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="slug" value={slug} />
              <button
                type="button"
                disabled={pending}
                onClick={() => setConfirmOpen(false)}
                className="min-h-11 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-navy-900 hover:bg-sky-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={pending}
                autoFocus
                className="min-h-11 rounded-xl bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50"
              >
                {pending ? "Registrando simulación…" : "Confirmar simulación"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
