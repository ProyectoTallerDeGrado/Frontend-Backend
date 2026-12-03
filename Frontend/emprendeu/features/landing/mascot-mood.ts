import type { MascotState } from "@/components/mascot/moods";

/** Tiempo sin atender a Foki antes de que se duerma y, después, de que se ponga triste. */
export const REST_AFTER_MS = 30_000;
export const SAD_AFTER_MS = 120_000;

export type MascotIdle = "awake" | "resting" | "sad";

export function resolveFloatingMascotState(input: {
  attended: boolean;
  speaking: boolean;
  idle: MascotIdle;
}): MascotState {
  if (input.attended) return "feliz";
  if (input.speaking) return "celebrando";
  if (input.idle === "sad") return "triste";
  if (input.idle === "resting") return "descansando";
  return "bienvenida";
}

/** Índice al azar distinto del anterior. `random` va en [0, 1). */
export function nextPhraseIndex(previous: number, length: number, random: number): number {
  if (previous < 0 || length < 2) return Math.floor(random * length);
  const index = Math.floor(random * (length - 1));
  return index >= previous ? index + 1 : index;
}
