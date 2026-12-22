"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, intField as int, str, uuidField } from "@/lib/action-helpers";
import { requireUser } from "@/modules/auth/session";
import { getDb } from "@/platform/db/client";
import { DrawError, runDrawSimulation, type SimulationSource } from "./service";

export interface SimulationFormState {
  error?: string;
  ok?: string;
  blockers?: string[];
}

function toState(e: unknown): SimulationFormState {
  return handleActionError<SimulationFormState>(e, (err) =>
    err instanceof DrawError ? { error: err.message, blockers: err.blockers } : null,
  );
}

export async function runSimulationAction(_: SimulationFormState, fd: FormData): Promise<SimulationFormState> {
  const user = await requireUser();
  const raffleId = uuidField(fd, "raffleId");
  if (!raffleId) return { error: "Rifa no válida." };
  const source: SimulationSource = str(fd, "source") === "synthetic" ? "synthetic" : "raffle_config";
  try {
    const { replay } = await runDrawSimulation(getDb(), user.id, raffleId, {
      source,
      idempotencyKey: str(fd, "idempotencyKey"),
      synthetic:
        source === "synthetic"
          ? { bookletCount: int(fd, "bookletCount"), numbersPerBooklet: int(fd, "numbersPerBooklet"), prizeCount: int(fd, "prizeCount") }
          : undefined,
    });
    revalidatePath(`/panel/rifas/${raffleId}/sorteos`);
    return { ok: replay ? "Esta simulación ya estaba registrada; no se creó otra." : "Simulación registrada. SIMULACIÓN — SIN VALIDEZ." };
  } catch (e) {
    return toState(e);
  }
}
