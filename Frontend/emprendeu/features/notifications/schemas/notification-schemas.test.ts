import { describe, expect, it } from "vitest";

import { broadcastInputSchema } from "./notification-schemas";

describe("broadcastInputSchema", () => {
  it("acepta un aviso para todos con expresión de Foki", () => {
    const parsed = broadcastInputSchema.safeParse({
      titulo: "Nueva feria universitaria",
      cuerpo: "Postula tu emprendimiento antes del viernes.",
      mood: "celebrando",
      alcance: "todos",
      ruta: "/training",
    });
    expect(parsed.success).toBe(true);
  });

  it("exige etapa_id cuando el alcance es por etapa", () => {
    const parsed = broadcastInputSchema.safeParse({
      titulo: "Recordatorio",
      cuerpo: "Sube tus evidencias esta semana.",
      mood: "duda",
      alcance: "etapa",
      etapa_id: null,
    });
    expect(parsed.success).toBe(false);
  });

  it("exige emprendimiento_id cuando el alcance es específico", () => {
    const parsed = broadcastInputSchema.safeParse({
      titulo: "Mensaje al equipo",
      cuerpo: "Tu mentor te espera hoy.",
      mood: "esperando",
      alcance: "emprendimiento",
    });
    expect(parsed.success).toBe(false);
  });
});
