import { z } from "zod";

export const mentorRoleSchema = z.enum(["docente", "jurado"]);
export const allyTypeSchema = z.enum(["entidad", "ong", "municipio", "empresa", "universidad"]);
export const sectorSchema = z.enum([
  "tecnologica",
  "gastronomica",
  "textil_artesanal",
  "verde_sostenible",
]);
export const activityTypeSchema = z.enum(["feria", "convocatoria", "evento"]);
export const activityScopeSchema = z.enum(["local", "internacional"]);
export const activityModalitySchema = z.enum(["presencial", "virtual", "hibrida"]);
export const fairOriginSchema = z.enum(["uagrm", "egresado", "externo"]);
export const fairStatusSchema = z.enum(["registrada", "confirmada", "cancelada"]);

export const publicMentorSchema = z.object({
  mentor_publico_id: z.number(),
  nombre: z.string(),
  rol: mentorRoleSchema,
  especialidad: z.string(),
  institucion: z.string().nullable(),
  biografia: z.string().nullable(),
  foto_url: z.string().nullable(),
  linkedin_url: z.string().nullable(),
  instagram_url: z.string().nullable(),
  sitio_web_url: z.string().nullable(),
  orden: z.number(),
  activo: z.boolean(),
});

export const allySchema = z.object({
  aliado_id: z.number(),
  nombre: z.string(),
  tipo: allyTypeSchema,
  descripcion: z.string().nullable(),
  logo_url: z.string().nullable(),
  sitio_web_url: z.string().nullable(),
  orden: z.number(),
  activo: z.boolean(),
});

export const showcaseProjectSchema = z.object({
  proyecto_vitrina_id: z.number(),
  nombre: z.string(),
  sector: sectorSchema,
  subsector: z.string().nullable(),
  resumen: z.string(),
  etapa: z.string().nullable(),
  equipo: z.string().nullable(),
  imagen_url: z.string().nullable(),
  sitio_web_url: z.string().nullable(),
  orden: z.number(),
  activo: z.boolean(),
});

export const publicActivitySchema = z.object({
  actividad_id: z.number(),
  titulo: z.string(),
  tipo: activityTypeSchema,
  alcance: activityScopeSchema,
  fecha_inicio: z.string(),
  fecha_fin: z.string().nullable(),
  lugar: z.string().nullable(),
  modalidad: activityModalitySchema,
  descripcion: z.string().nullable(),
  enlace_externo: z.string().nullable(),
  registro_feria_abierto: z.boolean(),
  cupos: z.number().nullable(),
  inscritos: z.number(),
  activo: z.boolean(),
});

export const publicEcosystemSchema = z.object({
  mentores: publicMentorSchema.array(),
  aliados: allySchema.array(),
  proyectos: showcaseProjectSchema.array(),
  actividades: publicActivitySchema.array(),
});

export const fairRegistrationReceivedSchema = z.object({
  postulacion_feria_id: z.number(),
  actividad_id: z.number(),
  actividad_titulo: z.string(),
  codigo_registro: z.string(),
  mensaje: z.string(),
});

export const fairRegistrationSchema = z.object({
  postulacion_feria_id: z.number(),
  actividad_id: z.number(),
  actividad_titulo: z.string(),
  nombre_emprendimiento: z.string(),
  sector: sectorSchema,
  nombre_contacto: z.string(),
  email: z.string(),
  telefono: z.string().nullable(),
  origen: fairOriginSchema,
  descripcion_producto: z.string().nullable(),
  requiere_energia: z.boolean(),
  estado: fairStatusSchema,
  fecha_registro: z.string(),
});

export const fairStatsSchema = z.object({
  total_inscripciones: z.number(),
  total_confirmadas: z.number(),
  ferias_abiertas: z.number(),
  por_feria: z
    .object({
      actividad_id: z.number(),
      titulo: z.string(),
      alcance: activityScopeSchema,
      fecha_inicio: z.string(),
      cupos: z.number().nullable(),
      registro_feria_abierto: z.boolean(),
      total: z.number(),
      confirmadas: z.number(),
    })
    .array(),
  por_sector: z
    .object({
      sector: sectorSchema,
      total: z.number(),
    })
    .array(),
  por_origen: z
    .object({
      origen: fairOriginSchema,
      total: z.number(),
    })
    .array(),
});

/** Validación de entrada del formulario público de registro rápido a ferias. */
export const fairRegistrationInputSchema = z.object({
  actividadId: z.coerce.number().int().positive("Elige una feria disponible."),
  nombreEmprendimiento: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre de tu emprendimiento.")
    .max(160),
  sector: sectorSchema,
  nombreContacto: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre de la persona responsable.")
    .max(160),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Ingresa un correo electrónico válido.")
    .max(254),
  telefono: z.string().trim().max(35).optional().default(""),
  origen: fairOriginSchema.default("uagrm"),
  descripcionProducto: z.string().trim().max(1000).optional().default(""),
  requiereEnergia: z.boolean().default(false),
});
