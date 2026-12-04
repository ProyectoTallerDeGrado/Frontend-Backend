"use client";

import { useEffect, useRef } from "react";

import { frame, SAMPLES, ss, type JourneyTarget, type Pt } from "../hero-morph";
import { motionPaused } from "../stores/motion-store";

/** Solo en escritorio y sin «reducir movimiento» la sección se fija y la órbita se transforma con el scroll. */
export const HERO_PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * Anima el hero cuadro a cuadro. El avance `p` sale del scroll real (la sección mide 400vh y su escenario es
 * `sticky`): si la persona se detiene, todo se detiene; si sube, todo vuelve. Sin fijar (celular) `p` vale 0 y
 * solo queda el giro ambiental. El giro lleva su propio reloj, que no avanza con «Pausar animaciones» ni con
 * «reducir movimiento». El bucle solo corre mientras la sección está en pantalla.
 *
 * Piezas (`data-*` dentro de la sección): `hero-text` y `hero-sub` (el texto, con parallax), `data-hero-orbit`
 * (opacidad de la órbita), las piezas de `OrbitSystem`, `hero-glow` y `hero-clone`.
 *
 * Fusión con «El camino» (`#camino`, que queda justo debajo cuando `p` = 1): se mide su primer cuadro (la
 * línea visible y los nodos, en píxeles de su escenario) para que los anillos se plieguen sobre esa línea y
 * los satélites vuelen a esos nodos, y se copia su escenario en `hero-clone`, que aparece encima mientras la
 * órbita se apaga. En `p` = 1 el escenario del hero se oculta y queda «El camino» real, idéntico a la copia.
 */

/** Mide el primer cuadro de «El camino» y copia su escenario. `null` si todavía no está dibujado. */
function measureJourney(w: number): { target: JourneyTarget; stage: HTMLElement } | null {
  const track = document.querySelector<HTMLElement>('#camino [role="list"]');
  const stage = track?.parentElement;
  const svg = track?.querySelector<SVGSVGElement>(":scope > svg");
  const base = svg?.querySelector<SVGPathElement>("path");
  if (!track || !stage || !svg || !base) return null;
  const s = stage.getBoundingClientRect();
  const v = svg.getBoundingClientRect();
  // El SVG mide lo mismo que su `viewBox` (1 unidad = 1 px), así que basta con desplazar.
  const at = (x: number, y: number): Pt => ({ x: v.left - s.left + x, y: v.top - s.top + y });

  // La parte visible de la línea (más un poco, para que salga de la pantalla), en puntos de igual largo.
  const total = base.getTotalLength();
  const seen: Pt[] = [];
  for (let l = 0; l <= total; l += 4) {
    const q = base.getPointAtLength(l);
    const pt = at(q.x, q.y);
    if (pt.x > w + 80) break;
    seen.push(pt);
  }
  if (seen.length < 2) return null;
  const line = Array.from({ length: SAMPLES + 1 }, (_, j) => seen[Math.round((j / SAMPLES) * (seen.length - 1))]);

  const nodes = Array.from(track.querySelectorAll<SVGGElement>(":scope > svg [data-node]")).map((g) => {
    const m = g.transform.baseVal.consolidate()?.matrix;
    return at(m?.e ?? 0, m?.f ?? 0);
  });
  if (nodes.length < 6) return null;
  return { target: { line, nodes }, stage };
}
export function useHeroMorph<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const q = <E extends Element>(sel: string) => section.querySelector<E>(sel);
    const qa = <E extends Element>(sel: string) => Array.from(section.querySelectorAll<E>(sel));

    const text = q<HTMLElement>("[data-hero-text]");
    const sub = q<HTMLElement>("[data-hero-sub]");
    const orbitWrap = q<HTMLElement>("[data-hero-orbit]");
    const orbitRoot = orbitWrap?.firstElementChild as HTMLElement | null;
    const rings = qa<SVGPathElement>("[data-ring]");
    const sats = qa<SVGCircleElement>("[data-sat]");
    const born = q<SVGCircleElement>("[data-born]");
    const core = q<SVGGElement>("[data-core]");
    const wave = q<SVGPathElement>("[data-wave]");
    const nodeGroup = q<SVGGElement>("[data-nodes]");
    const nodes = qa<SVGCircleElement>("[data-node]");
    const stage = q<HTMLElement>("[data-hero-stage]");
    const glow = q<HTMLElement>("[data-hero-glow]");
    const clone = q<HTMLElement>("[data-hero-clone]");
    if (!text || !sub || !orbitWrap || !orbitRoot || !core || !born || !wave || !nodeGroup || !stage || !glow || !clone) return;

    const pinned = window.matchMedia(HERO_PINNED);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let clock = 0;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let lastKey = "";
    // Medida de «El camino»: se toma (y se copia su escenario) al acercarse el final, y se rehace si cambia.
    let target: JourneyTarget | null = null;
    let dirty = true;
    let measuredW = 0;

    const syncJourney = (w: number) => {
      const got = measureJourney(w);
      if (!got) return;
      target = got.target;
      measuredW = w;
      dirty = false;
      const copy = got.stage.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      copy.removeAttribute("id");
      clone.replaceChildren(copy);
    };

    const progress = () => {
      if (!pinned.matches) return 0;
      const span = section.offsetHeight - window.innerHeight;
      return span > 0 ? Math.min(1, Math.max(0, -section.getBoundingClientRect().top / span)) : 0;
    };

    const draw = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!motionPaused() && !reduced.matches) clock += Math.min(dt, 0.1);

      // Lecturas primero (sin escrituras de por medio: no se fuerza el diseño).
      const p = progress();
      // Medidas del escenario (sin la barra de scroll), que es donde se centra la órbita y donde está «El camino».
      const w = stage.clientWidth || window.innerWidth;
      const h = stage.clientHeight || window.innerHeight;
      const unit = orbitRoot.offsetWidth / 600 || 1;
      const key = `${p.toFixed(4)}|${clock.toFixed(2)}|${w}|${h}|${unit}`;
      if (key === lastKey) return;
      lastKey = key;

      if (pinned.matches && p > 0.5 && (dirty || measuredW !== w)) syncJourney(w);
      const t = pinned.matches ? target : null;
      const f = frame(p, clock, w, h, unit, t);

      // Texto: el titular sube despacio (parallax contra la órbita) y se va; el resto se apaga antes.
      const textOut = ss(0.42, 0.6, p);
      text.style.translate = `0 ${-(60 * ss(0.15, 0.4, p) + 90 * textOut)}px`;
      text.style.opacity = p > 0 ? String(1 - textOut) : "";
      const subOut = ss(0.15, 0.35, p);
      sub.style.translate = `0 ${-30 * ss(0.15, 0.4, p)}px`;
      sub.style.opacity = p > 0 ? String(1 - subOut) : "";
      sub.style.visibility = subOut > 0.98 ? "hidden" : "";
      text.style.visibility = textOut > 0.98 ? "hidden" : "";

      // La opacidad de la órbita solo se toca al avanzar: en reposo manda el CSS (y la pantalla de carga).
      if (p > 0) orbitWrap.style.opacity = String(f.orbitOpacity);
      else orbitWrap.style.removeProperty("opacity");

      f.rings.forEach((ring, i) => {
        rings[i]?.setAttribute("d", ring.d);
        rings[i]?.setAttribute("stroke-opacity", ring.opacity.toFixed(3));
      });
      // El anillo interior, ya sobre la línea, se vuelve el trazo de «El camino»: blanco, 2 px y punteado «3 9»
      // con puntas redondas (los huecos se abren desde 0, así que pasa de línea continua a puntos sin salto).
      const inner = rings[0];
      if (inner) {
        if (f.land > 0) {
          inner.setAttribute("vector-effect", "none");
          inner.setAttribute("stroke-width", ((1.5 + 0.5 * f.land) / unit).toFixed(3));
          inner.setAttribute("stroke-dasharray", `${(3 / unit).toFixed(3)} ${((9 * f.land) / unit).toFixed(3)}`);
          inner.setAttribute("stroke-linecap", "round");
          inner.style.stroke = `color-mix(in srgb, white ${Math.round(f.land * 100)}%, currentColor)`;
        } else if (inner.style.stroke) {
          inner.setAttribute("vector-effect", "non-scaling-stroke");
          inner.setAttribute("stroke-width", "1.5");
          inner.removeAttribute("stroke-dasharray");
          inner.removeAttribute("stroke-linecap");
          inner.style.stroke = "";
        }
      }
      f.sats.forEach((s, i) => {
        const el = sats[i];
        if (!el) return;
        el.setAttribute("cx", s.x.toFixed(1));
        el.setAttribute("cy", s.y.toFixed(1));
        el.setAttribute("opacity", s.opacity.toFixed(3));
        el.setAttribute("r", s.r.toFixed(2));
        // Posado, cada punto se viste de nodo apagado de «El camino» (fondo navy, borde blanco al 30 %).
        const landed = String(f.land > 0.5);
        if (el.dataset.landed !== landed) el.dataset.landed = landed;
      });
      born.setAttribute("cx", f.born.x.toFixed(1));
      born.setAttribute("cy", f.born.y.toFixed(1));
      born.setAttribute("r", f.born.r.toFixed(2));
      born.setAttribute("opacity", f.born.opacity.toFixed(3));
      core.setAttribute("transform", `translate(300 300) scale(${(f.core.r / 90).toFixed(4)}) translate(-300 -300)`);
      core.setAttribute("opacity", f.core.opacity.toFixed(3));

      if (p > 0.6) wave.setAttribute("d", f.wave.d);
      wave.setAttribute("stroke-dashoffset", (1 - f.wave.drawn).toFixed(4));
      wave.style.visibility = f.wave.drawn > 0 ? "" : "hidden";
      nodeGroup.setAttribute("opacity", f.nodeOpacity.toFixed(3));
      f.nodes.forEach((n, k) => {
        const el = nodes[k];
        if (!el) return;
        el.setAttribute("cx", n.x.toFixed(1));
        el.setAttribute("cy", n.y.toFixed(1));
        el.setAttribute("r", n.r.toFixed(2));
        const lit = String(n.lit);
        if (el.dataset.lit !== lit) el.dataset.lit = lit;
      });

      // El resplandor se va con el núcleo; la copia de «El camino» aparece y, al llegar, queda la real.
      glow.style.opacity = p > 0 ? String(1 - ss(0.55, 0.8, p)) : "";
      clone.style.opacity = t ? String(ss(0.8, 0.95, p)) : "0";
      stage.style.visibility = t && p >= 0.999 ? "hidden" : "";
    };

    const loop = (now: number) => {
      draw(now);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(section);
    start();

    // Si «El camino» cambia de tamaño (fuentes, ventana), su primer cuadro se vuelve a medir.
    const journeyTrack = document.querySelector('#camino [role="list"]');
    const ro = new ResizeObserver(() => {
      dirty = true;
    });
    if (journeyTrack) ro.observe(journeyTrack);

    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
