import { describe, expect, it } from "vitest";

import { publicActivitySchema, publicMentorSchema } from "@/features/ecosystem/schemas/ecosystem-schemas";

import { boDayKey } from "./calendar";
import { buildDemoActivities, DEMO_MENTORS } from "./demo-data";

const now = new Date("2026-12-31T02:00:00Z");

describe("datos de demostración", () => {
  it("cumplen el contrato del portal público", () => {
    expect(() => publicMentorSchema.array().parse(DEMO_MENTORS)).not.toThrow();
    expect(() => publicActivitySchema.array().parse(buildDemoActivities(now))).not.toThrow();
  });

  it("nunca abren registro a ferias", () => {
    expect(buildDemoActivities(now).some((a) => a.registro_feria_abierto)).toBe(false);
  });

  it("calculan las fechas desde el día de Bolivia", () => {
    // 02:00 UTC del 31 todavía es 30 en Bolivia; la actividad de «mañana» cae el 31.
    expect(boDayKey(buildDemoActivities(now)[2].fecha_inicio)).toBe("2026-12-31");
  });
});
