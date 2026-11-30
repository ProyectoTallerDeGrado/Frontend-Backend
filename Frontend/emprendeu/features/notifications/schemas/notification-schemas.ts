import { z } from "zod";

import { MASCOT_MOODS, type MascotState } from "@/components/mascot/moods";

const MOOD_IDS = MASCOT_MOODS.map((m) => m.id) as [MascotState, ...MascotState[]];

export const MOBILE_ROUTE_OPTIONS = [
  { value: "/home", label: "Inicio" },
  { value: "/journey", label: "Camino y retos" },
  { value: "/mentoring", label: "Mentorías" },
  { value: "/mentoring/tasks", label: "Compromisos" },
  { value: "/training", label: "Capacitaciones" },
  { value: "/coach", label: "Coach IA" },
  { value: "/account", label: "Mi perfil" },
] as const;

export const moodSchema = z.enum(MOOD_IDS);

export const broadcastInputSchema = z
  .object({
    titulo: z.string().trim().min(2, "Escribe un título (mínimo 2 caracteres).").max(120, "Máximo 120 caracteres."),
    cuerpo: z.string().trim().min(2, "Escribe el mensaje del aviso.").max(500, "Máximo 500 caracteres."),
    mood: moodSchema,
    alcance: z.enum(["todos", "etapa", "emprendimiento"]),
    etapa_id: z.number().int().positive().nullable().optional(),
    emprendimiento_id: z.number().int().positive().nullable().optional(),
    ruta: z.string().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.alcance === "etapa" && !data.etapa_id) {
      ctx.addIssue({ code: "custom", path: ["etapa_id"], message: "Elige una etapa." });
    }
    if (data.alcance === "emprendimiento" && !data.emprendimiento_id) {
      ctx.addIssue({ code: "custom", path: ["emprendimiento_id"], message: "Elige un emprendimiento." });
    }
  });

export const broadcastResultSchema = z.object({
  enviados: z.number().int().nonnegative(),
  mood: moodSchema,
  titulo: z.string(),
  cuerpo: z.string(),
  alcance: z.enum(["todos", "etapa", "emprendimiento"]),
});

export const broadcastHistoryItemSchema = z.object({
  clave: z.string(),
  mood: moodSchema,
  titulo: z.string(),
  cuerpo: z.string(),
  ruta: z.string().nullable(),
  destinatarios: z.number().int().nonnegative(),
  enviado_en: z.string(),
});

export const broadcastOverviewSchema = z.object({
  dispositivos_registrados: z.number().int().nonnegative(),
  usuarios_con_push: z.number().int().nonnegative(),
  fcm_configurado: z.boolean(),
  envios_recientes: z.array(broadcastHistoryItemSchema),
});
