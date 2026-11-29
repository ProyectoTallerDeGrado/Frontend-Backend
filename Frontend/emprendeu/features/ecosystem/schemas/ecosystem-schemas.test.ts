import { describe, expect, it } from "vitest";

import { initialsOf } from "../constants";
import { fairRegistrationInputSchema, publicEcosystemSchema } from "./ecosystem-schemas";

describe("ecosystem schemas", () => {
  it("valida una inscripción rápida a feria y normaliza el correo", () => {
    const parsed = fairRegistrationInputSchema.parse({
      actividadId: 2,
      nombreEmprendimiento: "  Café Altiplano  ",
      sector: "gastronomica",
      nombreContacto: "Lucía Fernández",
      email: "  LUCIA@UAGRM.EDU.BO ",
      origen: "uagrm",
      requiereEnergia: true,
    });
    expect(parsed.nombreEmprendimiento).toBe("Café Altiplano");
    expect(parsed.email).toBe("lucia@uagrm.edu.bo");
  });

  it("rechaza un sector fuera de los cuatro definidos", () => {
    const res = fairRegistrationInputSchema.safeParse({
      actividadId: 1,
      nombreEmprendimiento: "Mi proyecto",
      sector: "otro",
      nombreContacto: "Juan Pérez",
      email: "juan@uagrm.edu.bo",
    });
    expect(res.success).toBe(false);
  });

  it("valida el payload consolidado del portal público", () => {
    const parsed = publicEcosystemSchema.parse({
      mentores: [],
      aliados: [],
      proyectos: [],
      actividades: [],
    });
    expect(parsed.actividades).toEqual([]);
  });

  it("calcula iniciales limpias omitiendo grados académicos", () => {
    expect(initialsOf("MSc. Rodrigo Vaca Suárez")).toBe("RV");
    expect(initialsOf("Distrito Emprende")).toBe("DE");
  });
});
