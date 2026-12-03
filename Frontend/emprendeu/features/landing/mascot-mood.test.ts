import { describe, expect, it } from "vitest";

import { nextPhraseIndex, resolveFloatingMascotState } from "./mascot-mood";

describe("Foki flotante", () => {
  const base = { attended: false, speaking: false, idle: "awake" } as const;

  it("prioriza atención, luego frase, luego inactividad", () => {
    expect(resolveFloatingMascotState(base)).toBe("bienvenida");
    expect(resolveFloatingMascotState({ ...base, idle: "resting" })).toBe("descansando");
    expect(resolveFloatingMascotState({ ...base, idle: "sad" })).toBe("triste");
    expect(resolveFloatingMascotState({ ...base, speaking: true, idle: "sad" })).toBe("celebrando");
    expect(resolveFloatingMascotState({ attended: true, speaking: true, idle: "sad" })).toBe("feliz");
  });

  it("no repite la frase anterior", () => {
    for (let previous = 0; previous < 4; previous++) {
      for (const random of [0, 0.34, 0.67, 0.999]) {
        const next = nextPhraseIndex(previous, 4, random);
        expect(next).not.toBe(previous);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThan(4);
      }
    }
  });
});
