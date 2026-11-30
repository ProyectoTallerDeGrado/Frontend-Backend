"use server";

import { revalidatePath } from "next/cache";

import { authedFetch } from "@/features/auth";
import { ApiError } from "@/lib/api-client";

import { broadcastInputSchema, broadcastResultSchema } from "../schemas/notification-schemas";
import type { BroadcastActionResult, BroadcastInput } from "../types";

export async function sendBroadcastAction(input: BroadcastInput): Promise<BroadcastActionResult> {
  const parsed = broadcastInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisa los campos del aviso." };
  }
  try {
    const raw = await authedFetch("/notifications/broadcast", {
      method: "POST",
      body: {
        ...parsed.data,
        etapa_id: parsed.data.alcance === "etapa" ? parsed.data.etapa_id : null,
        emprendimiento_id: parsed.data.alcance === "emprendimiento" ? parsed.data.emprendimiento_id : null,
      },
    });
    const result = broadcastResultSchema.parse(raw);
    revalidatePath("/notifications");
    const message =
      result.enviados === 0
        ? "No hubo emprendedores activos para ese filtro; no se envió ningún aviso."
        : `Notificación enviada a ${result.enviados} emprendedor(es) con Foki (${result.mood}).`;
    return { ok: true, message, result };
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      return { ok: false, message: "No tienes permiso para enviar notificaciones." };
    }
    if (error instanceof ApiError && error.status === 422) {
      return { ok: false, message: "Algún campo de la notificación no es válido." };
    }
    return { ok: false, message: "No se pudo enviar la notificación. Intenta de nuevo." };
  }
}
