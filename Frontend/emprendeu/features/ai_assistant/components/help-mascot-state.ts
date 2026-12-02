import type { MascotState } from "@/components/mascot/moods";

import type { HelpMessage } from "../types";

export type HelpMascotInput = {
  open: boolean;
  hovered: boolean;
  pending: boolean;
  typing: boolean;
  idle: boolean;
  celebrating: boolean;
  lastMessage?: HelpMessage;
};

/**
 * Decide la expresión de Foki según el estado actual del chatbot de ayuda:
 * pensando al consultar, celebrando/feliz al responder con IA, duda con guía sin IA,
 * triste ante un error, esperando al escribir y descansando tras inactividad.
 */
export function resolveHelpMascotState(input: HelpMascotInput): MascotState {
  if (input.pending) return "pensando";
  if (!input.open) {
    if (input.hovered) return "feliz";
    return input.idle ? "descansando" : "bienvenida";
  }
  if (input.typing) return "esperando";
  if (input.celebrating) return "celebrando";
  if (input.idle) return "descansando";
  if (input.lastMessage?.role === "assistant") {
    if (input.lastMessage.error) return "triste";
    if (input.lastMessage.origin === "guia") return "duda";
    return "feliz";
  }
  return "bienvenida";
}
