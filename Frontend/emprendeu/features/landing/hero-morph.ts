/**
 * Geometría del hero «Orbit Zoom + Orbit Morphing» (funciones puras, sin DOM). La órbita vive en una caja de
 * 600 × 600 unidades (centro en 300, 300); el camino final se define en píxeles del escenario y se pasa a esas
 * unidades. Todo depende de `p` (0–1, el avance del scroll por la sección fijada) y del reloj del giro.
 *
 * Etapas: 0–0,15 hero quieto · 0,15–0,40 la órbita crece y el texto se retira · 0,40–0,65 la órbita desborda
 * la pantalla y los anillos se deforman · 0,65–0,85 los anillos se pliegan sobre la línea de «El camino» y los
 * satélites (más uno que nace del núcleo) van a sus seis nodos · 0,8–1 aparece encima el primer cuadro de
 * «El camino» y lo de la órbita se funde con él (`JourneyTarget`). Sin esa medida, cae en un camino propio.
 */

export const BOX = 600;
export const C = BOX / 2;
/** Puntos por anillo: suficientes para que el anillo plegado sobre el camino se vea liso. */
export const SAMPLES = 144;

export const RINGS = [
  { r: 120, period: 60, dashed: false, opacity: 0.22 },
  { r: 195, period: 90, dashed: true, opacity: 0.35 },
  { r: 270, period: 130, dashed: false, opacity: 0.22 },
] as const;

/** Satélites: anillo, ángulo inicial (grados, 0 = arriba, sentido horario), color y la fase a la que van. */
export const SATELLITES = [
  { ring: 1, angle: 46, fill: "var(--primary)", stroke: "rgb(255 255 255 / .3)", node: 4 },
  { ring: 1, angle: -48, fill: "white", stroke: "none", node: 1 },
  { ring: 1, angle: 140, fill: "var(--navy-900)", stroke: "rgb(255 255 255 / .3)", node: 5 },
  { ring: 2, angle: 220, fill: "var(--accent-bright)", stroke: "none", node: 0 },
  { ring: 2, angle: 28, fill: "var(--navy-900)", stroke: "rgb(255 255 255 / .3)", node: 2 },
] as const;
/** La sexta fase: un punto que nace del núcleo. */
export const NEW_NODE = 3;
export const PHASE_COUNT = 6;

/** Radio de los satélites y del núcleo, en unidades de la caja. */
export const DOT_R = 8.5;
export const CORE_R = 90;

export type Pt = { x: number; y: number };

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
/** Tramo suavizado: 0 antes de `a`, 1 después de `b`. */
export const ss = (a: number, b: number, p: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeIn = (t: number) => t * t;

/** Ángulo actual de un satélite según el reloj del giro (segundos). */
export const satAngle = (i: number, clock: number) => {
  const s = SATELLITES[i];
  return s.angle + (360 * clock) / RINGS[s.ring].period;
};

const polar = (r: number, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return { x: C + r * Math.sin(a), y: C - r * Math.cos(a) };
};

/** Camino final, en píxeles del escenario (ancho `w`, alto `h`). */
export function pathLayout(w: number, h: number) {
  const x0 = 0.08 * w;
  const x1 = 0.92 * w;
  const n0 = 0.14 * w;
  const dx = (0.72 * w) / (PHASE_COUNT - 1);
  const cy = 0.6 * h;
  const amp = 0.085 * h;
  const at = (x: number): Pt => ({ x, y: cy - amp * Math.cos((Math.PI * (x - n0)) / dx) });
  const nodes = Array.from({ length: PHASE_COUNT }, (_, k) => at(n0 + k * dx));
  return { x0, x1, at, nodes };
}

/**
 * Destino medido en la sección «El camino» (píxeles de su escenario en el primer cuadro): la línea visible,
 * muestreada en `SAMPLES + 1` puntos de izquierda a derecha, y el centro de sus seis nodos.
 */
export type JourneyTarget = { line: Pt[]; nodes: Pt[] };

export type Frame = {
  zoom: number;
  rings: { d: string; opacity: number }[];
  /** 0–1: el anillo interior, ya sobre la línea, toma el trazo punteado de «El camino» (solo con `JourneyTarget`). */
  land: number;
  sats: (Pt & { r: number; opacity: number })[];
  born: Pt & { r: number; opacity: number };
  core: { r: number; opacity: number };
  wave: { d: string; drawn: number };
  nodes: (Pt & { r: number; lit: boolean })[];
  nodeOpacity: number;
  orbitOpacity: number;
};

const pathOf = (pts: Pt[]) =>
  pts.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join("");

/**
 * Un cuadro completo. `toLocal` pasa píxeles del escenario a unidades de la caja; `unit` son píxeles por
 * unidad (los radios de los nodos se fijan en píxeles para que coincidan con los de «El camino»).
 */
export function frame(p: number, clock: number, w: number, h: number, unit: number, target?: JourneyTarget | null): Frame {
  const toLocal = (q: Pt): Pt => ({ x: C + (q.x - w / 2) / unit, y: C + (q.y - h / 2) / unit });
  const layout = pathLayout(w, h);
  // Con «El camino» medido, todo aterriza sobre su primer cuadro; si no, sobre un camino propio.
  const onLine = (u: number): Pt =>
    target ? target.line[Math.round(u * (target.line.length - 1))] : layout.at(lerp(layout.x0, layout.x1, u));
  const nodesLocal = (target ? target.nodes : layout.nodes).map(toLocal);
  // Al final, lo de la órbita se funde con la copia de «El camino» que aparece encima (ver `useHeroMorph`).
  const handoff = target ? 1 - ss(0.9, 0.98, p) : 1;
  const land = target ? ss(0.8, 0.9, p) : 0;

  // Etapas 2 y 3: la órbita crece (despacio y luego de golpe) y los satélites se separan del centro.
  const zoom = 1 + 0.6 * ss(0.15, 0.4, p) + 2.9 * easeIn(clamp((p - 0.4) / 0.25));
  const spread = 1 + 0.3 * ss(0.15, 0.45, p);
  // Deformación de los anillos: sube en la etapa 3 y se apaga al llegar al camino.
  const wobble = 0.12 * Math.sin(Math.PI * clamp((p - 0.4) / 0.42));

  const rings = RINGS.map((ring, i) => {
    const morph = ss(0.45 + 0.04 * i, 0.8, p);
    const strand = (i - 1) * 14 * (1 - ss(0.75, 0.9, p));
    const pts: Pt[] = [];
    // Ya plegado, el anillo interior es la ida y la vuelta sobre la misma línea: basta la ida (así el punteado
    // no se superpone consigo mismo y coincide con el de «El camino»).
    const last = i === 0 && land > 0 ? SAMPLES / 2 : SAMPLES;
    for (let j = 0; j <= last; j++) {
      // Desde la izquierda, por arriba, a la derecha y de vuelta por abajo: el anillo se pliega sobre el camino.
      const deg = 270 + (360 * j) / SAMPLES;
      const r = ring.r * zoom * (1 + wobble * Math.sin((3 * deg * Math.PI) / 180 + i * 1.7));
      const u = j <= SAMPLES / 2 ? j / (SAMPLES / 2) : (SAMPLES - j) / (SAMPLES / 2);
      const onPath = toLocal(onLine(u));
      pts.push(lerpPt(polar(r, deg), { x: onPath.x, y: onPath.y + strand / unit }, morph));
    }
    // Con «El camino» medido queda un solo trazo: los anillos de fuera se apagan antes de que llegue.
    const fade = i === 0 ? 1 : target ? 1 - ss(0.72, 0.82, p) : 1 - ss(0.85, 0.97, p);
    // El interior termina con la opacidad de la línea de «El camino» (blanco al 16 %).
    const base = ring.opacity * (1 + 0.6 * ss(0.7, 0.9, p));
    const opacity = i === 0 && target ? lerp(base, 0.16, land) : base * fade * handoff;
    return { d: pathOf(pts), opacity };
  });

  const dotFade = target ? handoff : 1 - ss(0.86, 0.92, p);
  const sats = SATELLITES.map((s, i) => {
    const orbit = polar(RINGS[s.ring].r * zoom * spread, satAngle(i, clock));
    const move = ss(0.48 + 0.025 * i, 0.82, p);
    // Al posarse, cada punto toma el tamaño de un nodo de «El camino» (7 px).
    return { ...lerpPt(orbit, nodesLocal[s.node], move), r: lerp(DOT_R, 7 / unit, land), opacity: dotFade };
  });
  const born = {
    ...lerpPt({ x: C, y: C }, nodesLocal[NEW_NODE], ss(0.66, 0.84, p)),
    r: DOT_R * ss(0.62, 0.72, p),
    opacity: dotFade,
  };

  const core = {
    r: CORE_R * (1 + 0.5 * ss(0.15, 0.4, p)) * (1 + 2.2 * easeIn(clamp((p - 0.4) / 0.25))),
    opacity: 1 - ss(0.6, 0.78, p),
  };

  const wavePts: Pt[] = [];
  for (let j = 0; j <= SAMPLES; j++) wavePts.push(toLocal(layout.at(lerp(layout.x0, layout.x1, j / SAMPLES))));
  const drawn = target ? 0 : ss(0.84, 0.98, p);
  const span = layout.x1 - layout.x0;
  const nodes = layout.nodes.map((n, k) => ({
    ...nodesLocal[k],
    r: 7 / unit,
    lit: drawn > 0 && drawn >= (n.x - layout.x0) / span,
  }));

  return {
    zoom,
    rings,
    land,
    sats,
    born,
    core,
    wave: { d: pathOf(wavePts), drawn },
    nodes,
    nodeOpacity: target ? 0 : ss(0.84, 0.9, p),
    orbitOpacity: 0.55 + 0.45 * ss(0.3, 0.55, p),
  };
}

/** Anillo inicial (sin zoom ni deformación), para el HTML del servidor. */
export function restingRing(i: number) {
  const pts: Pt[] = [];
  for (let j = 0; j <= SAMPLES; j++) pts.push(polar(RINGS[i].r, 270 + (360 * j) / SAMPLES));
  return pathOf(pts);
}

/** Posición inicial de un satélite (reloj en 0). */
export const restingSat = (i: number) => polar(RINGS[SATELLITES[i].ring].r, SATELLITES[i].angle);
