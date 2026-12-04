import { MASCOT_MOODS, type MascotState } from "@/components/mascot/moods";
import type { PublicEcosystem } from "@/features/ecosystem";

/**
 * Textos de la landing. Sin estadísticas inventadas. Confirmado con el CIE-U: postular y participar es
 * gratis, es para estudiantes de la UAGRM y el coach IA funciona también sin internet.
 * Todo el texto visible vive aquí; los componentes solo deciden la forma.
 */

/** Etiquetas de acción: una sola forma de decir cada cosa en toda la página. */
/** Última sección: quiénes somos, dónde estamos y redes oficiales del CIE-U. */
export const ABOUT = {
  eyebrow: "Quiénes somos",
  title: "CIE-U",
  fullName: "Centro de Innovación y Emprendimiento Universitario",
  text: "Somos el centro de emprendimiento de la Facultad de Ciencias Económicas y Empresariales. Acompañamos a estudiantes de la UAGRM a convertir sus ideas en emprendimientos reales, con preincubación, asesores, capacitaciones y una red de aliados.",
  placeTitle: "Dónde estamos",
  place: "Facultad de Ciencias Económicas y Empresariales (FCEE) · UAGRM · Santa Cruz de la Sierra, Bolivia",
  photoAlt: "Espacio de coworking del CIE-U en la FCEE, con el escudo de la facultad y el letrero «Coworking»",
  photoCaption: "Nuestro espacio de coworking en la FCEE.",
  socialTitle: "Síguenos",
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61559919075754",
    instagram: "https://www.instagram.com/cieu.fcee/?hl=es-la",
    youtube: "https://www.youtube.com/@CIEU-FCEE",
    email: "cieu.fcee@uagrm.edu.bo",
  },
} as const;

export const CTA = {
  apply: "Postula tu emprendimiento",
  applyShort: "Postular",
  staff: "Personal CIE-U",
  panel: "Ir al panel",
  howItWorks: "Ver cómo funciona",
  registerFair: "Postular a feria",
} as const;

/**
 * Enlace de descarga de la app del emprendedor (Play Store o APK). Mientras sea `null`, la landing
 * indica entrar desde la app sin enlazar a ningún sitio.
 */
export const APP_DOWNLOAD_URL: string | null = null;

/** Anclas de la cabecera (escritorio y móvil). */
export const NAV_LINKS = [
  { href: "#camino", label: "El camino" },
  { href: "#destacados", label: "Destacados" },
  { href: "#mentores", label: "Mentores" },
  { href: "#agenda", label: "Agenda" },
  { href: "#preguntas", label: "Preguntas" },
] as const;

/** Lo que gira alrededor de la idea en el hero. */
export const ORBIT_LABELS = ["Mentorías", "Coach IA", "Retos y XP", "Capacitaciones", "Comunidad"] as const;

/** Pantalla de carga de la portada (la órbita girando). */
export const LOADER = {
  label: "Cargando la página del CIE-U",
  text: "Poniendo tu idea en órbita",
} as const;

/** Franja de aliados bajo el hero. */
export const ALLIES_STRIP = {
  title: "Con el respaldo de entidades colaboradoras y ONGs",
} as const;

/** «Emprendedores destacados»: la vitrina del ecosistema (`proyectos`). */
export const FEATURED = {
  /** El puente desde «El camino»: la línea sigue y lleva a los destacados. */
  bridge: {
    label: "Del potencial a la realidad",
    titleLines: ["Algunos ya hicieron", "realidad sus ideas."],
    text: "El camino no termina aquí.",
  },
  label: "Hechos en el CIE-U",
  titleLines: ["Emprendedores", "destacados."],
  lead: "Equipos de estudiantes que empezaron con una idea y hoy la están construyendo, cada uno en su etapa.",
  showDetails: "Ver la descripción del proyecto",
  hideDetails: "Ocultar la descripción del proyecto",
  visit: "Visitar sitio",
} as const;

/** «Agenda pública y ferias» (`public-calendar.tsx`). */
export const AGENDA = {
  title: "Agenda pública y ferias.",
  lead: "Descubre las convocatorias, capacitaciones y ferias que pueden impulsar tu emprendimiento.",
  upcoming: "Próximos eventos",
  empty: "No hay eventos próximos por ahora.",
  open: "Ver el detalle del día",
  details: "Detalles",
  placeTbd: "Lugar por confirmar",
  /** Leyenda del calendario, en el orden en que se muestra. */
  legend: { convocatoria: "Convocatorias", evento: "Talleres y eventos", feria: "Ferias" },
} as const;

/** «El camino»: las seis fases del emprendimiento (solo en la landing; el programa registra cuatro etapas). */
export const PHASES = [
  {
    numeral: "I",
    icon: "idea",
    name: "Ideación / Prototipado",
    text: "Conviertes una idea en algo que se puede mostrar: bocetas la solución y armas un primer prototipo.",
  },
  {
    numeral: "II",
    icon: "validate",
    name: "Preincubación",
    text: "Validas el problema, hablas con posibles clientes y defines tu propuesta de valor.",
  },
  {
    numeral: "III",
    icon: "build",
    name: "Incubación",
    text: "Construyes un prototipo, haces tus primeras ventas de prueba y ordenas los números.",
  },
  {
    numeral: "IV",
    icon: "grow",
    name: "Crecimiento / Consolidación",
    text: "Presentas tu plan financiero, consolidas tu modelo y creces con clientes reales.",
  },
  {
    numeral: "V",
    icon: "scale",
    name: "Escalabilidad",
    text: "Piensas en expandir y replicar tu modelo: más clientes, nuevos mercados y un equipo que crece.",
  },
  {
    numeral: "VI",
    icon: "graduate",
    name: "Graduación",
    text: "Tu emprendimiento camina solo y sigue en la red del CIE-U.",
  },
] as const;

export type PhaseIcon = (typeof PHASES)[number]["icon"];

/** Textos de la apertura y el cierre del recorrido de fases. */
export const JOURNEY = {
  label: "Las etapas",
  titleLines: ["UN EMPRENDIMIENTO", "NO NACE", "DE GOLPE."],
  text: "En el CIE-U avanzas por fases, una a la vez: cada etapa tiene retos claros y la coordinación te pasa a la siguiente cuando tu emprendimiento está listo.",
  hint: "SIGUE BAJANDO →",
  outroLines: ["Y ESTO ES", "UN SOLO CAMINO."],
  outroText: "Con asesor, Coach IA, retos y comunidad en cada fase. Es gratis y es para estudiantes de la UAGRM.",
} as const;

/** Lo que contiene la app (cada paso cambia la pantalla del teléfono). */
export const APP_FEATURES = [
  {
    key: "home",
    title: "Inicio: tu semana de un vistazo",
    text: "Tu nivel, el siguiente reto y los compromisos que acordaste con tu asesor, apenas abres la app.",
  },
  {
    key: "journey",
    title: "Camino: retos que suman XP",
    text: "Cada etapa tiene retos. Al cumplirlos ganas XP e insignias, subes de nivel y desbloqueas la siguiente parte del camino.",
  },
  {
    key: "mentoring",
    title: "Mentorías: agenda con tu asesor",
    text: "Eliges un horario libre de tu asesor y listo. Después de cada sesión quedan sus recomendaciones y tus compromisos.",
  },
  {
    key: "coach",
    title: "Coach IA: pregunta sin vergüenza",
    text: "Responde con los materiales del CIE-U y te muestra de dónde sacó cada respuesta. Lo descargas una vez y funciona sin internet.",
  },
] as const;

export type AppFeatureKey = (typeof APP_FEATURES)[number]["key"];

/** Pestañas de la barra inferior de la app de ejemplo. */
export const PHONE_TABS = ["Inicio", "Camino", "Coach", "Mentorías", "Perfil"] as const;

/** «Lo esencial»: solo datos confirmados. Fechas de convocatoria y contacto se agregan cuando el CIE-U los dé. */
/**
 * «Lo que necesitas saber» (`essentials.tsx`): cinco escenas de tipografía gigante y el cierre «TÚ.».
 * Solo condiciones confirmadas por el CIE-U.
 */
export const ESSENTIALS = {
  title: "Lo que necesitas saber.",
  lead: "Antes de postular, lo práctico.",
  scenes: [
    {
      big: "0 Bs.",
      title: "El costo no es una barrera.",
      text: "Postular y participar en el programa es completamente gratis.",
    },
    { big: "UAGRM", title: "Tu talento tiene un lugar.", text: "Participa individualmente o con tu equipo." },
    {
      big: "1 idea.",
      title: "No necesitas tenerlo todo resuelto.",
      text: "La preincubación existe para ayudarte a validar tu idea.",
    },
    {
      big: "1 app.",
      title: "Tu camino, en tu bolsillo.",
      text: "Un celular para utilizar la aplicación del emprendedor. El Coach IA también funciona sin internet.",
    },
    {
      big: "CIE-U",
      title: "Aquí comienza tu historia.",
      text: "Facultad de Ciencias Económicas y Empresariales · UAGRM · Santa Cruz.",
    },
  ],
  final: { big: "TÚ.", text: "El siguiente punto del camino eres tú." },
} as const;

export const APPLY_STEPS = [
  {
    title: "Postula en línea",
    text: "Cuéntanos quién eres y de qué trata tu emprendimiento. Te toma unos minutos.",
  },
  {
    title: "La coordinación revisa",
    text: "El equipo del CIE-U lee tu postulación y te responde por correo.",
  },
  {
    title: "Entras al programa",
    text: "Recibes tu cuenta, instalas la app y empiezas por la preincubación con un asesor.",
  },
] as const;

export const FAQ = [
  {
    q: "¿Puedo postular con mi equipo?",
    a: "Sí. Un emprendimiento puede tener varios integrantes, y cada uno usa la app con su cuenta.",
  },
  {
    q: "¿Qué pasa si me atraso?",
    a: "Nadie te expulsa. Si tu emprendimiento se detiene o un compromiso se vence, tu asesor se entera y te busca para destrabarlo.",
  },
  {
    q: "¿Cómo consigo la app?",
    a: "Al entrar al programa recibes tu cuenta y te indicamos cómo instalarla. La web es solo para el personal del CIE-U.",
  },
  {
    q: "¿El coach funciona sin internet?",
    a: "Sí. Lo descargas desde tu perfil en la app y responde en el celular, sin conexión.",
  },
] as const;

/** Conversación de ejemplo del coach en la pantalla del teléfono. */
export const COACH_CHAT = {
  question: "¿Cómo valido si alguien pagaría por mi idea?",
  answer: "Habla con 5 posibles clientes antes de construir nada. Pregunta cómo resuelven hoy el problema.",
  source: "Guía de validación del CIE-U",
} as const;

/** Mascota 3D: textos de la sección y botones para probar cada estado de animación. */
export const MASCOT = {
  sectionLabel: "Mascota del CIE-U",
  canvasLabel: "Bombilla amigable, la mascota del CIE-U",
  statesLabel: "Probar estados de la mascota",
  /** Estados que muestra la página `/mascota`. */
  studioStates: MASCOT_MOODS,
  studioTitle: "Conoce a la mascota del CIE-U",
  studioLead: "Arrastra para girarla y usa la rueda o dos dedos para acercarte.",
  studioBack: "Volver al inicio",
} as const;

export type { MascotState };

/** Foki flotante de la portada: frases que suelta al hacer clic. */
export const FLOATING_MASCOT = {
  buttonLabel: "Pedirle ánimo a Foki",
  phrases: [
    "¡Tu idea merece una oportunidad!",
    "Un paso pequeño hoy también cuenta.",
    "Habla con un cliente hoy: vas a aprender algo.",
    "Equivocarte rápido es avanzar rápido.",
    "No esperes que esté perfecto para mostrarlo.",
    "Tú puedes. Empieza por lo más simple.",
    "Cada «no» te acerca a un mejor «sí».",
    "Los grandes proyectos empezaron como una duda.",
    "Pide ayuda: emprender en equipo pesa menos.",
    "¡Sigue así, que vas encendiendo la chispa!",
  ],
} as const;

/**
 * Datos de respaldo del portal del ecosistema cuando el backend no está disponible o aún no tiene
 * registros cargados. Las fotos de la vitrina son **de referencia** (Unsplash, `public/brand/showcase/`)
 * hasta tener las de cada emprendimiento. Los campos de imagen/logo quedan en `null` para mostrar los recuadros de
 * reserva hasta recibir los activos oficiales del CIE-U.
 */
export const FALLBACK_ECOSYSTEM: PublicEcosystem = {
  aliados: [
    {
      aliado_id: 1,
      nombre: "FCEE · UAGRM",
      tipo: "universidad",
      descripcion: "Facultad de Ciencias Económicas y Empresariales.",
      logo_url: null,
      sitio_web_url: null,
      orden: 1,
      activo: true,
    },
    {
      aliado_id: 2,
      nombre: "Distrito Emprende · GAMSC",
      tipo: "municipio",
      descripcion: "Programa municipal de ferias y fortalecimiento emprendedor.",
      logo_url: null,
      sitio_web_url: null,
      orden: 2,
      activo: true,
    },
    {
      aliado_id: 3,
      nombre: "Entidad colaboradora",
      tipo: "entidad",
      descripcion: "Vinculación empresarial y mentoría sectorial.",
      logo_url: null,
      sitio_web_url: null,
      orden: 3,
      activo: true,
    },
    {
      aliado_id: 4,
      nombre: "ONG Aliada de Impacto",
      tipo: "ong",
      descripcion: "Formación juvenil y acompañamiento técnico.",
      logo_url: null,
      sitio_web_url: null,
      orden: 4,
      activo: true,
    },
    {
      aliado_id: 5,
      nombre: "Red de Innovación Verde",
      tipo: "ong",
      descripcion: "Impulso a proyectos sostenibles y economía circular.",
      logo_url: null,
      sitio_web_url: null,
      orden: 5,
      activo: true,
    },
    {
      aliado_id: 6,
      nombre: "Hub Tecnológico Aliado",
      tipo: "empresa",
      descripcion: "Espacio de prototipado y soporte tecnológico.",
      logo_url: null,
      sitio_web_url: null,
      orden: 6,
      activo: true,
    },
  ],
  proyectos: [
    {
      proyecto_vitrina_id: 1,
      nombre: "AgroSensor",
      sector: "tecnologica",
      subsector: "Agrotecnología e IoT",
      resumen: "Sensores de humedad de bajo costo para pequeños agricultores del norte integrado.",
      etapa: "Incubación",
      equipo: "FCEE · UAGRM",
      imagen_url: "/brand/showcase/agrosensor.jpg",
      sitio_web_url: null,
      orden: 1,
      activo: true,
    },
    {
      proyecto_vitrina_id: 2,
      nombre: "Delivery Barrio",
      sector: "tecnologica",
      subsector: "Plataforma de comercio local",
      resumen: "Aplicación liviana de pedidos y reposición para tiendas de barrio en Santa Cruz.",
      etapa: "Preincubación",
      equipo: "Estudiantes UAGRM",
      imagen_url: "/brand/showcase/delivery-barrio.jpg",
      sitio_web_url: null,
      orden: 2,
      activo: true,
    },
    {
      proyecto_vitrina_id: 3,
      nombre: "Café Altiplano",
      sector: "gastronomica",
      subsector: "Cafetería de especialidad",
      resumen: "Tostaduría y barra de café boliviano con trazabilidad directa desde los Yungas.",
      etapa: "Incubación",
      equipo: "FCEE · UAGRM",
      imagen_url: "/brand/showcase/cafe-altiplano.jpg",
      sitio_web_url: null,
      orden: 3,
      activo: true,
    },
    {
      proyecto_vitrina_id: 4,
      nombre: "Posada del Oriente",
      sector: "gastronomica",
      subsector: "Hotelería y cocina regional",
      resumen: "Experiencias de hospedaje boutique con gastronomía cruceña de temporada.",
      etapa: "Crecimiento",
      equipo: "Turismo y Negocios",
      imagen_url: "/brand/showcase/posada-del-oriente.jpg",
      sitio_web_url: null,
      orden: 4,
      activo: true,
    },
    {
      proyecto_vitrina_id: 5,
      nombre: "Tejidos Andinos",
      sector: "textil_artesanal",
      subsector: "Moda y tejido artesanal",
      resumen: "Prendas contemporáneas tejidas a mano junto a asociaciones locales de artesanas.",
      etapa: "Crecimiento",
      equipo: "Diseño y Gestión",
      imagen_url: "/brand/showcase/tejidos-andinos.jpg",
      sitio_web_url: null,
      orden: 5,
      activo: true,
    },
    {
      proyecto_vitrina_id: 6,
      nombre: "EcoEnvases",
      sector: "verde_sostenible",
      subsector: "Empaques compostables",
      resumen: "Envases biodegradables para gastronomía fabricados con fibra residual de caña de azúcar.",
      etapa: "Preincubación",
      equipo: "FCEE · UAGRM",
      imagen_url: "/brand/showcase/ecoenvases.jpg",
      sitio_web_url: null,
      orden: 6,
      activo: true,
    },
  ],
  mentores: [
    {
      mentor_publico_id: 1,
      nombre: "MSc. Rodrigo Vaca Suárez",
      rol: "docente",
      especialidad: "Validación de mercado y modelos de negocio",
      institucion: "FCEE · UAGRM",
      biografia: "Docente de administración estratégica y asesor de equipos universitarios en etapa temprana.",
      foto_url: null,
      linkedin_url: "https://www.linkedin.com",
      instagram_url: null,
      sitio_web_url: null,
      orden: 1,
      activo: true,
    },
    {
      mentor_publico_id: 2,
      nombre: "Lic. Patricia Hurtado Camacho",
      rol: "docente",
      especialidad: "Finanzas aplicadas y estructura de costos",
      institucion: "FCEE · UAGRM",
      biografia: "Especialista en finanzas para pymes y evaluación económica de emprendimientos emergentes.",
      foto_url: null,
      linkedin_url: "https://www.linkedin.com",
      instagram_url: null,
      sitio_web_url: null,
      orden: 2,
      activo: true,
    },
    {
      mentor_publico_id: 3,
      nombre: "Ing. Marcelo Justiniano Paz",
      rol: "jurado",
      especialidad: "Producto digital, software y escalamiento",
      institucion: "Ecosistema Tech Santa Cruz",
      biografia: "Jurado en competencias de innovación tecnológica y mentor de equipos de base digital.",
      foto_url: null,
      linkedin_url: "https://www.linkedin.com",
      instagram_url: null,
      sitio_web_url: "https://example.org",
      orden: 3,
      activo: true,
    },
    {
      mentor_publico_id: 4,
      nombre: "Dra. Verónica Salvatierra Roca",
      rol: "jurado",
      especialidad: "Economía circular y proyectos sostenibles",
      institucion: "Red de Impacto Verde",
      biografia: "Evaluadora de emprendimientos de triple impacto, sostenibilidad y cadenas locales.",
      foto_url: null,
      linkedin_url: "https://www.linkedin.com",
      instagram_url: "https://www.instagram.com",
      sitio_web_url: null,
      orden: 4,
      activo: true,
    },
  ],
  actividades: [
    {
      actividad_id: 1,
      titulo: "Feria Municipal Distrito Emprende",
      tipo: "feria",
      alcance: "local",
      fecha_inicio: "2026-12-12T13:00:00Z",
      fecha_fin: "2026-12-13T22:00:00Z",
      lugar: "Parque Urbano Central · Santa Cruz",
      modalidad: "presencial",
      descripcion: "Espacio municipal para exponer productos, validar ventas en vivo y conectar con compradores locales.",
      enlace_externo: null,
      registro_feria_abierto: true,
      cupos: 40,
      inscritos: 12,
      activo: true,
    },
    {
      actividad_id: 2,
      titulo: "Feria Universitaria CIE-U · Expo Ideas",
      tipo: "feria",
      alcance: "local",
      fecha_inicio: "2026-12-19T14:00:00Z",
      fecha_fin: null,
      lugar: "Campus FCEE · UAGRM",
      modalidad: "presencial",
      descripcion: "Muestra semestral de prototipos estudiantiles y ronda relámpago de retroalimentación con jurados.",
      enlace_externo: null,
      registro_feria_abierto: true,
      cupos: 30,
      inscritos: 9,
      activo: true,
    },
    {
      actividad_id: 3,
      titulo: "Convocatoria Internacional Hult Prize OnCampus",
      tipo: "convocatoria",
      alcance: "internacional",
      fecha_inicio: "2027-01-15T15:00:00Z",
      fecha_fin: "2027-02-20T23:59:00Z",
      lugar: "Postulación global · Sede UAGRM",
      modalidad: "hibrida",
      descripcion: "Competencia internacional de emprendimiento universitario de impacto con pase a semifinales regionales.",
      enlace_externo: "https://www.hultprize.org",
      registro_feria_abierto: false,
      cupos: null,
      inscritos: 0,
      activo: true,
    },
    {
      actividad_id: 4,
      titulo: "Demo Day & Pitch de Invierno",
      tipo: "evento",
      alcance: "local",
      fecha_inicio: "2027-02-05T19:00:00Z",
      fecha_fin: null,
      lugar: "Auditorio FCEE · UAGRM",
      modalidad: "presencial",
      descripcion: "Presentación abierta de equipos graduados frente a docentes, aliados institucionales e invitados.",
      enlace_externo: null,
      registro_feria_abierto: false,
      cupos: null,
      inscritos: 0,
      activo: true,
    },
  ],
};
