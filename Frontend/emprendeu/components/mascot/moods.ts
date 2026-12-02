/**
 * Expresiones oficiales de Foki (compartidas entre landing, chatbot de ayuda y consola de
 * notificaciones). Módulo puro sin `'use client'` para poder importarse desde servidor y cliente.
 */
export const MASCOT_MOODS = [
  {
    id: "bienvenida",
    label: "Bienvenida",
    hint: "Saluda con la palma abierta y te invita a pasar.",
    image: "/brand/foki/bienvenida.png",
  },
  {
    id: "feliz",
    label: "Feliz",
    hint: "Sonríe radiante con las manos en la cintura y una estrella sobre la cabeza.",
    image: "/brand/foki/feliz.png",
  },
  {
    id: "celebrando",
    label: "Celebrando",
    hint: "Salta de alegría con los puños arriba.",
    image: "/brand/foki/celebrando.png",
  },
  {
    id: "pensando",
    label: "Pensando",
    hint: "Se lleva la mano al mentón y mira hacia arriba.",
    image: "/brand/foki/pensando.png",
  },
  {
    id: "duda",
    label: "Duda",
    hint: "Mira con curiosidad hacia el signo de interrogación con una mano en la cintura.",
    image: "/brand/foki/duda.png",
  },
  {
    id: "esperando",
    label: "Esperando respuesta",
    hint: "Junta las manos al pecho y espera con cara de preocupación.",
    image: "/brand/foki/esperando.png",
  },
  {
    id: "triste",
    label: "Triste",
    hint: "Entrelaza las manos al pecho con párpados caídos y una lágrima.",
    image: "/brand/foki/triste.png",
  },
  {
    id: "enojado",
    label: "Enojado",
    hint: "Se enciende en rojo con vapor sobre la cabeza y los puños en la cintura.",
    image: "/brand/foki/enojado.png",
  },
  {
    id: "descansando",
    label: "Descansando",
    hint: "Se sienta con sueño y tres puntos de luz sobre la cabeza.",
    image: "/brand/foki/descansando.png",
  },
] as const;

export type MascotState = (typeof MASCOT_MOODS)[number]["id"];
export type MascotMoodMeta = (typeof MASCOT_MOODS)[number];

export function getMascotMood(id: MascotState): MascotMoodMeta {
  return MASCOT_MOODS.find((m) => m.id === id) ?? MASCOT_MOODS[0];
}
