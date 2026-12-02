import type { PublicActivity, PublicMentor } from "@/features/ecosystem";

import { boDayKey } from "./calendar";

/**
 * Datos ficticios para demostraciones: con el interruptor activo, la portada muestra estos mentores y
 * actividades en lugar de los del backend. Poner en `false` (o borrar este archivo) para quitarlos.
 */
export const SHOW_DEMO_DATA = true;

type MentorSeed = Pick<PublicMentor, "nombre" | "rol" | "especialidad" | "institucion" | "biografia"> & {
  /** Id de la foto en images.unsplash.com (licencia Unsplash). */
  photo: string;
};

const MENTORS: MentorSeed[] = [
  {
    nombre: "MSc. Daniela Rojas Méndez",
    rol: "docente",
    especialidad: "Modelo de negocio y validación temprana",
    institucion: "FCEE · UAGRM",
    biografia: "Acompaña a equipos que recién empiezan a probar su idea con clientes reales.",
    photo: "1580489944761-15a19d654956",
  },
  {
    nombre: "Lic. Jorge Antelo Vargas",
    rol: "docente",
    especialidad: "Costos, precios y punto de equilibrio",
    institucion: "FCEE · UAGRM",
    biografia: "Ayuda a ordenar las cuentas antes de salir a vender.",
    photo: "1500648767791-00dcc994a43e",
  },
  {
    nombre: "MSc. Carla Méndez Ortiz",
    rol: "docente",
    especialidad: "Marketing digital y marca",
    institucion: "FCEE · UAGRM",
    biografia: "Trabaja mensajes, canales y primeras campañas con presupuesto pequeño.",
    photo: "1573497019940-1c28c88b4f3e",
  },
  {
    nombre: "Ing. Álvaro Suárez Roca",
    rol: "jurado",
    especialidad: "Producto digital y tecnología",
    institucion: "Ecosistema Tech Santa Cruz",
    biografia: "Evalúa prototipos y orienta sobre qué construir primero.",
    photo: "1507003211169-0a1dd7228f2d",
  },
  {
    nombre: "Lic. Mariana Paz Ribera",
    rol: "jurado",
    especialidad: "Inversión y presentación de proyectos",
    institucion: "Red de Inversión Local",
    biografia: "Prepara a los equipos para explicar su negocio en pocos minutos.",
    photo: "1760543998147-117ae5649c5c",
  },
  {
    nombre: "Dr. Luis Fernando Vaca",
    rol: "jurado",
    especialidad: "Sostenibilidad e impacto social",
    institucion: "Red de Impacto Verde",
    biografia: "Revisa el efecto ambiental y social de cada propuesta.",
    photo: "1568602471122-7832951cc4c5",
  },
];

export const DEMO_MENTORS: PublicMentor[] = MENTORS.map(({ photo, biografia, ...mentor }, index) => ({
  ...mentor,
  // Las personas de las fotos no son quienes dice la ficha: se aclara en la propia tarjeta.
  biografia: `${biografia} (Perfil de demostración, foto referencial.)`,
  mentor_publico_id: index + 1,
  foto_url: `https://images.unsplash.com/photo-${photo}?fm=jpg&q=70&w=900&h=1100&fit=crop&crop=faces`,
  linkedin_url: null,
  instagram_url: null,
  sitio_web_url: null,
  orden: index + 1,
  activo: true,
}));

type ActivitySeed = Pick<PublicActivity, "titulo" | "tipo" | "lugar" | "modalidad" | "descripcion"> & {
  /** Días respecto de hoy y hora local de Bolivia. */
  inDays: number;
  hour: number;
};

const ACTIVITIES: ActivitySeed[] = [
  { inDays: -6, hour: 10, tipo: "evento", titulo: "Taller de modelo Canvas", modalidad: "presencial", lugar: "Aula 12 · FCEE", descripcion: "Armamos el primer lienzo de cada idea." },
  { inDays: -2, hour: 18, tipo: "evento", titulo: "Charla: cómo hablar con clientes", modalidad: "virtual", lugar: "Sala virtual CIE-U", descripcion: "Entrevistas cortas para validar antes de construir." },
  { inDays: 1, hour: 15, tipo: "evento", titulo: "Mentoría abierta de finanzas", modalidad: "presencial", lugar: "CIE-U · FCEE", descripcion: "Trae tus costos y revísalos con un docente." },
  { inDays: 3, hour: 9, tipo: "feria", titulo: "Feria Universitaria Expo Ideas", modalidad: "presencial", lugar: "Campus FCEE · UAGRM", descripcion: "Muestra de prototipos estudiantiles." },
  { inDays: 8, hour: 8, tipo: "convocatoria", titulo: "Convocatoria de preincubación", modalidad: "hibrida", lugar: "CIE-U · FCEE", descripcion: "Abren los cupos para nuevos equipos." },
  { inDays: 12, hour: 19, tipo: "evento", titulo: "Noche de pitch", modalidad: "presencial", lugar: "Auditorio FCEE", descripcion: "Presenta tu proyecto en tres minutos." },
  { inDays: 20, hour: 10, tipo: "feria", titulo: "Feria Distrito Emprende", modalidad: "presencial", lugar: "Parque Urbano Central", descripcion: "Venta y validación en vivo con público." },
  { inDays: 27, hour: 16, tipo: "evento", titulo: "Taller de marca y redes", modalidad: "virtual", lugar: "Sala virtual CIE-U", descripcion: "Mensaje, identidad y primeras publicaciones." },
  { inDays: 35, hour: 9, tipo: "convocatoria", titulo: "Reto de emprendimiento verde", modalidad: "hibrida", lugar: "Sede UAGRM", descripcion: "Propuestas con impacto ambiental positivo." },
  { inDays: 42, hour: 18, tipo: "evento", titulo: "Demo Day del CIE-U", modalidad: "presencial", lugar: "Auditorio FCEE", descripcion: "Los equipos muestran sus avances a jurados y aliados." },
];

/** Actividades con fechas relativas a `now`, para que el calendario de la demo nunca quede vacío. */
export function buildDemoActivities(now: Date): PublicActivity[] {
  const today = Date.parse(`${boDayKey(now)}T00:00:00Z`);
  return ACTIVITIES.map(({ inDays, hour, ...activity }, index) => ({
    ...activity,
    actividad_id: index + 1,
    alcance: "local",
    // Bolivia es UTC−4 fijo.
    fecha_inicio: new Date(today + inDays * 86_400_000 + (hour + 4) * 3_600_000).toISOString(),
    fecha_fin: null,
    enlace_externo: null,
    // Siempre cerrado: con IDs ficticios, el registro escribiría sobre actividades reales del backend.
    registro_feria_abierto: false,
    cupos: null,
    inscritos: 0,
    activo: true,
  }));
}
