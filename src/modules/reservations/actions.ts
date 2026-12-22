"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { str } from "@/lib/action-helpers";
import { getDb } from "@/platform/db/client";
import { checkRateLimit, extractClientIp } from "./rate-limit";
import { parseParticipantsPayload } from "./participants";
import { confirmSimulatedPurchase, releaseReservation, reserveNumbers, ReservationError } from "./service";
import { isDemoPurchaseConfirmationEnabled } from "./service";
import { revalidatePath } from "next/cache";

export interface ReserveState {
  error?: string;
  unavailable?: string[];
}

export interface ConfirmSimulationState { error?: string; ok?: string }

async function clientId() {
  return extractClientIp(await headers());
}

export async function reserveAction(_prev: ReserveState, fd: FormData): Promise<ReserveState> {
  if (!(await checkRateLimit(`reserve:${await clientId()}`, 15, 60_000)))
    return { error: "Demasiados intentos. Espere un minuto e intente de nuevo." };
  const slug = str(fd, "slug").slice(0, 120);
  const participantsRaw = str(fd, "participants");
  const participants = participantsRaw ? parseParticipantsPayload(participantsRaw) : undefined;
  if (participants === null) return { error: "Los datos de los participantes no son validos." };
  let token: string | null = null;
  let replay = false;
  try {
    const res = await reserveNumbers(getDb(), {
      slug,
      numbers: str(fd, "numbers").split(",").filter(Boolean).slice(0, 200),
      requestKey: str(fd, "requestKey"),
      buyer: { name: str(fd, "name"), email: str(fd, "email"), phone: str(fd, "phone") },
      participants,
      consent: str(fd, "consent") === "on",
      sellerToken: str(fd, "sellerToken") || undefined,
    });
    token = res.token;
    replay = res.replay;
  } catch (e) {
    if (e instanceof ReservationError) return { error: e.message, unavailable: e.unavailable };
    console.error("reserveAction", e instanceof Error ? e.message : "error");
    return { error: "No se pudo completar la reserva de demostracion. Intente de nuevo." };
  }
  if (replay || !token) {
    return {
      error: "Esta solicitud ya fue procesada. Conserva el enlace de tu reserva original o realiza una nueva selección.",
    };
  }
  redirect(`/r/${encodeURIComponent(slug)}/reserva/${token}`);
}

export async function releaseAction(fd: FormData): Promise<void> {
  const token = str(fd, "token");
  const slug = str(fd, "slug").slice(0, 120);
  if (await checkRateLimit(`release:${await clientId()}`, 30, 60_000)) await releaseReservation(getDb(), token);
  redirect(`/r/${encodeURIComponent(slug)}/reserva/${token}`);
}

export async function confirmSimulatedPurchaseAction(_prev: ConfirmSimulationState, fd: FormData): Promise<ConfirmSimulationState> {
  if (!isDemoPurchaseConfirmationEnabled()) return { error: "La confirmación simulada no está habilitada en este ambiente." };
  if (!(await checkRateLimit(`demo-confirm:${await clientId()}`, 8, 60_000))) return { error: "Demasiados intentos. Espera un minuto e inténtalo de nuevo." };
  const token = str(fd, "token");
  try {
    const result = await confirmSimulatedPurchase(getDb(), token);
    const slug = str(fd, "slug").slice(0, 120);
    revalidatePath(`/r/${encodeURIComponent(slug)}/reserva/${token}`);
    revalidatePath(`/panel/rifas/${result.raffleId}`);
    revalidatePath(`/panel/rifas/${result.raffleId}/responsables`);
    return { ok: result.replay ? "La compra y el pago simulados ya estaban registrados." : "Compra y pago ficticios registrados. No hubo cobro ni venta real." };
  } catch (e) {
    if (e instanceof ReservationError) return { error: e.message };
    console.error("demo_confirmation_failed");
    return { error: "No se pudo registrar la simulación. La reserva y los números conservan su estado." };
  }
}
