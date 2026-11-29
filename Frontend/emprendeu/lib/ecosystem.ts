/**
 * Etiquetas y utilidades puras de presentación del portal del ecosistema.
 * Compartidas entre `features/landing` (cliente y servidor) y `features/ecosystem`.
 */

export const SECTORS = [
  {
    key: "tecnologica",
    label: "Tecnológica",
    shortLabel: "Tecnológica",
    description: "Software, automatización, plataformas digitales, hardware e IoT.",
    pillClass: "bg-blue-100 text-info-foreground",
    barClass: "bg-primary",
    frameClass: "bg-blue-50 text-info-foreground border-primary/20",
  },
  {
    key: "gastronomica",
    label: "Gastronómica",
    shortLabel: "Gastronómica",
    description: "Alimentos, cafeterías de especialidad, hotelería y experiencias culinarias.",
    pillClass: "bg-warning-tint text-warning-foreground",
    barClass: "bg-gold",
    frameClass: "bg-warning-soft text-warning-foreground border-warning-border",
  },
  {
    key: "textil_artesanal",
    label: "Textil y artesanal",
    shortLabel: "Textil / Artesanal",
    description: "Moda contemporánea, tejidos locales, diseño de autor y oficios artesanales.",
    pillClass: "bg-danger-tint text-danger-foreground",
    barClass: "bg-chart-3",
    frameClass: "bg-danger-tint/55 text-danger-foreground border-danger-foreground/20",
  },
  {
    key: "verde_sostenible",
    label: "Verde y sostenible",
    shortLabel: "Verde / Sostenible",
    description: "Economía circular, empaques biodegradables, reciclaje e impacto ambiental.",
    pillClass: "bg-success-tint text-success-foreground",
    barClass: "bg-success",
    frameClass: "bg-success-tint/65 text-success-foreground border-success/25",
  },
] as const;

export type EcosystemSectorKey = (typeof SECTORS)[number]["key"];

export const SECTOR_BY_KEY = Object.fromEntries(SECTORS.map((s) => [s.key, s])) as Record<
  EcosystemSectorKey,
  (typeof SECTORS)[number]
>;

export const MENTOR_ROLE_LABELS = {
  docente: "Docente especialista",
  jurado: "Jurado especialista",
} as const;

export const ALLY_TYPE_LABELS = {
  universidad: "Universidad",
  municipio: "Gobierno municipal",
  entidad: "Entidad colaboradora",
  ong: "ONG",
  empresa: "Empresa aliada",
} as const;

export const ACTIVITY_TYPE_LABELS = {
  feria: "Feria",
  convocatoria: "Convocatoria",
  evento: "Evento",
} as const;

export const ACTIVITY_SCOPE_LABELS = {
  local: "Local",
  internacional: "Internacional",
} as const;

export const ACTIVITY_MODALITY_LABELS = {
  presencial: "Presencial",
  virtual: "Virtual",
  hibrida: "Híbrida",
} as const;

export const FAIR_ORIGIN_LABELS = {
  uagrm: "Estudiante UAGRM",
  egresado: "Egresado / graduado",
  externo: "Emprendedor invitado",
} as const;

export const FAIR_STATUS_LABELS = {
  registrada: "Registrada",
  confirmada: "Confirmada",
  cancelada: "Cancelada",
} as const;

/** Iniciales limpias para los recuadros temporales de logotipo y fotografía. */
export function initialsOf(name: string): string {
  const parts = name
    .replace(/^(MSc\.|Lic\.|Ing\.|Dra\.|Dr\.)\s+/i, "")
    .replace(/[·/–—-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((p) => /[a-zA-ZÁÉÍÓÚÑáéíóúñ]/.test(p));
  if (parts.length === 0) return "CI";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
