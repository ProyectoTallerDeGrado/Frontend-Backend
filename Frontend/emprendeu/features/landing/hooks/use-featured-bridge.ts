"use client";

import { useEffect, useRef } from "react";

import { ss } from "../hero-morph";
import { HERO_PINNED } from "./use-hero-morph";

/** Radio del nodo (px) cuando la línea llega a él. */
const NODE_R = 9;
/** Dónde termina la línea (fracción del alto del escenario): ahí está el nodo. */
const NODE_Y = 0.95;
/** Hasta dónde sube el nodo (fracción del alto) mientras se vuelve círculo. */
const CIRCLE_TOP = 0.2;

/**
 * Recorrido estático (celular, «reducir movimiento»): caja de 1000 × 1000 estirada al bloque, con trazo que no
 * se deforma. Entra arriba a la derecha, donde sale «El camino», rodea el texto por la izquierda y baja al nodo.
 */
export const BRIDGE_PATH =
  "M 940 -20 Q 940 40 860 40 H 140 Q 60 40 60 120 V 760 Q 60 840 140 840 H 460 Q 500 840 500 880 V 950";

/**
 * El mismo recorrido en píxeles del escenario fijado (ahí se dibuja con `stroke-dashoffset`, que con un trazo
 * que no se deforma no mide bien). Entra arriba a la derecha, justo donde sale la de «El camino» (mismo
 * margen y radio que `journey-track.tsx`), va a la izquierda, baja y vuelve al nodo del medio; termina en el
 * borde de arriba del nodo (el círculo cuelga de ahí).
 */
function bridgePath(w: number, h: number) {
  const top = 0.14 * h;
  const right = w - Math.max(64, 0.07 * w);
  const left = Math.max(64, 0.07 * w);
  const r = Math.min(140, 0.12 * w, 0.12 * h);
  const bottom = 0.84 * h;
  const cx = w / 2;
  const node = NODE_Y * h;
  const r2 = Math.min(40, (node - bottom) / 2);
  return `M ${right} -20 V ${top - r} Q ${right} ${top} ${right - r} ${top} H ${left + r} Q ${left} ${top} ${left} ${top + r} V ${bottom - r} Q ${left} ${bottom} ${left + r} ${bottom} H ${cx - r2} Q ${cx} ${bottom} ${cx} ${bottom + r2} V ${node}`;
}

/**
 * Puente entre «El camino» y «Emprendedores destacados», ligado al scroll real (mismo modo que el hero: solo
 * escritorio sin «reducir movimiento»; si no, todo queda quieto y visible). `t` es el avance por la sección
 * fijada y empieza antes de 0, mientras el escenario todavía sube:
 *
 * desde que asoma hasta 0,18 la línea coral se dibuja (sigue la de «El camino», arriba a la derecha) y entra el texto · 0,16–0,2 aparece el nodo ·
 * 0,24–0,5 la vista baja (todo sube) y el nodo crece en un círculo blanco de borde coral colgado de la línea ·
 * 0,42–0,54 entra el título de los destacados dentro del círculo · 0,52–0,76 el círculo crece hasta cubrir la
 * pantalla · 0,76–0,92 el título sube y entra el texto; detrás sube la cuadrícula.
 *
 * Piezas (`data-*`): `bridge-layer` (línea y texto, que suben juntos), `bridge-line`, `bridge-text`,
 * `bridge-circle`, `bridge-heading` y `bridge-lead`.
 */
export function useFeaturedBridge<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = <E extends Element>(sel: string) => root.querySelector<E>(sel);
    const layer = q<HTMLElement>("[data-bridge-layer]");
    const line = q<SVGPathElement>("[data-bridge-line]");
    const text = q<HTMLElement>("[data-bridge-text]");
    const circle = q<HTMLElement>("[data-bridge-circle]");
    const heading = q<HTMLElement>("[data-bridge-heading]");
    const lead = q<HTMLElement>("[data-bridge-lead]");
    const stage = q<HTMLElement>("[data-bridge-stage]");
    const svg = line?.ownerSVGElement;
    if (!layer || !line || !svg || !text || !circle || !heading || !lead || !stage) return;

    const pinned = window.matchMedia(HERO_PINNED);
    let raf = 0;
    let visible = false;
    let lastKey = "";
    let lastSize = "";

    const reset = () => {
      for (const el of [layer, text, circle, heading, lead]) el.removeAttribute("style");
      line.style.strokeDashoffset = "";
      svg.setAttribute("viewBox", "0 0 1000 1000");
      line.setAttribute("d", BRIDGE_PATH);
      line.setAttribute("vector-effect", "non-scaling-stroke");
      lastKey = "";
      lastSize = "";
    };

    const draw = () => {
      if (!pinned.matches) {
        if (lastKey !== "off") {
          reset();
          lastKey = "off";
        }
        return;
      }
      const span = root.offsetHeight - window.innerHeight;
      const t = span > 0 ? -root.getBoundingClientRect().top / span : 0;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const key = `${t.toFixed(4)}|${w}|${h}`;
      if (key === lastKey) return;
      lastKey = key;
      if (lastSize !== `${w}|${h}`) {
        lastSize = `${w}|${h}`;
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        line.setAttribute("d", bridgePath(w, h));
        line.removeAttribute("vector-effect");
      }

      // La línea y el texto: se dibuja, entra el texto y, al bajar la vista, todo sube.
      // Empieza cuando el escenario asoma (así sigue sin corte a la de «El camino», que sale por abajo).
      line.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, (t + h / span) / (0.18 + h / span))));
      text.style.opacity = String(ss(-0.2, 0, t) * (1 - ss(0.25, 0.36, t)));
      const rise = ss(0.24, 0.5, t);
      const shift = -rise * (NODE_Y - CIRCLE_TOP) * h;
      layer.style.translate = `0 ${shift}px`;

      // El nodo es el mismo círculo: aparece, crece colgado de la línea y luego cubre toda la pantalla.
      const big = Math.min(0.3 * w, 0.55 * h);
      const cyBig = CIRCLE_TOP * h + big;
      const cover = Math.hypot(w / 2, Math.max(cyBig, h - cyBig)) + 40;
      let r: number;
      let cy: number;
      if (t < 0.5) {
        r = NODE_R * ss(0.16, 0.2, t) + (big - NODE_R) * rise;
        cy = NODE_Y * h + shift + r;
      } else {
        r = big + (cover - big) * ss(0.52, 0.76, t);
        cy = cyBig;
      }
      circle.style.display = r > 0.5 ? "block" : "none";
      circle.style.width = circle.style.height = `${2 * r}px`;
      circle.style.left = `${w / 2 - r}px`;
      circle.style.top = `${cy - r}px`;

      // El título, dentro del círculo; al final sube para dejar sitio a la cuadrícula.
      const top = (1 - ss(0.76, 0.9, t)) * (CIRCLE_TOP * h + 0.45 * big) + ss(0.76, 0.9, t) * 0.12 * h;
      heading.style.top = `${top}px`;
      heading.style.opacity = String(ss(0.42, 0.54, t));
      heading.style.visibility = t < 0.42 ? "hidden" : "visible";
      lead.style.opacity = String(ss(0.78, 0.92, t));
    };

    const loop = () => {
      draw();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(root);
    const onChange = () => draw();
    pinned.addEventListener("change", onChange);
    draw();

    return () => {
      io.disconnect();
      pinned.removeEventListener("change", onChange);
      cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
