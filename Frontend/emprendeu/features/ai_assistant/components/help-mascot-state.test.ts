import { describe, expect, it } from "vitest";

import { resolveHelpMascotState, type HelpMascotInput } from "./help-mascot-state";

const base: HelpMascotInput = {
  open: false,
  hovered: false,
  pending: false,
  typing: false,
  idle: false,
  celebrating: false,
};

describe("resolveHelpMascotState", () => {
  it("saluda cerrado en reposo, sonríe en hover y descansa al quedar inactivo", () => {
    expect(resolveHelpMascotState(base)).toBe("bienvenida");
    expect(resolveHelpMascotState({ ...base, hovered: true })).toBe("feliz");
    expect(resolveHelpMascotState({ ...base, idle: true })).toBe("descansando");
    expect(resolveHelpMascotState({ ...base, idle: true, hovered: true })).toBe("feliz");
  });

  it("prioriza pensando mientras consulta al asistente", () => {
    expect(resolveHelpMascotState({ ...base, open: true, pending: true, typing: true })).toBe("pensando");
    expect(resolveHelpMascotState({ ...base, open: false, pending: true })).toBe("pensando");
  });

  it("reacciona al escribir, celebrar, responder con IA, guía o error", () => {
    expect(resolveHelpMascotState({ ...base, open: true, typing: true })).toBe("esperando");
    expect(resolveHelpMascotState({ ...base, open: true, celebrating: true })).toBe("celebrando");
    expect(
      resolveHelpMascotState({
        ...base,
        open: true,
        lastMessage: { id: 1, role: "assistant", text: "Listo", origin: "ia" },
      }),
    ).toBe("feliz");
    expect(
      resolveHelpMascotState({
        ...base,
        open: true,
        lastMessage: { id: 2, role: "assistant", text: "Guía", origin: "guia" },
      }),
    ).toBe("duda");
    expect(
      resolveHelpMascotState({
        ...base,
        open: true,
        lastMessage: { id: 3, role: "assistant", text: "Falló", error: true },
      }),
    ).toBe("triste");
  });

  it("pasa a descansando tras inactividad con el chat abierto", () => {
    expect(
      resolveHelpMascotState({
        ...base,
        open: true,
        idle: true,
        lastMessage: { id: 1, role: "assistant", text: "Listo", origin: "ia" },
      }),
    ).toBe("descansando");
  });
});
