"use client";

import { useEffect, useRef } from "react";

import { useMotionStore } from "../stores/motion-store";

/** Radio de las curvas de la línea (px). */
const CURVE = 40;
/** Cuánto «pesa» un tramo horizontal frente a uno vertical al repartir el scroll (los horizontales van más rápido). */
const H_WEIGHT = 0.3;

type Node = { el: HTMLElement; x: number; y: number; len: number };
type Sample = { len: number; key: number; x: number; y: number };

/**
 * Línea coral de «Cómo postular», en píxeles del contenedor. Entra arriba al centro (donde termina la del «TÚ.»),
 * gira a la izquierda hasta la columna de nodos (`[data-path-node]`) y baja por el del título. Si los pasos están
 * en fila (`md` en adelante) gira a la derecha y corre por encima de ellos, sigue más allá del último, baja por la
 * derecha y entra por el costado derecho al botón final (`[data-path-end]`); si están apilados, baja recta y entra
 * al botón por la izquierda.
 *
 * El avance se reparte por el recorrido: cada tramo vertical cuenta su alto y cada horizontal un 30 % de su ancho,
 * así la línea cruza la fila sin quedarse atrás. La punta empieza en el borde de abajo de la pantalla (justo donde
 * la dejó la anterior) y llega al botón cuando este está al 62 % del alto. Cada nodo y el botón se encienden
 * (`data-lit`) al llegarles. Con «reducir movimiento» o «Pausar animaciones» queda entera y todo encendido.
 */
export function useApplyPath<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const paused = useMotionStore((s) => s.paused);

  useEffect(() => {
    const root = ref.current;
    const line = root?.querySelector<SVGPathElement>("[data-path-line]");
    const base = root?.querySelector<SVGPathElement>("[data-path-base]");
    const endEl = root?.querySelector<HTMLElement>("[data-path-end]");
    if (!root || !line || !base || !endEl) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 768px)");

    let nodes: Node[] = [];
    let samples: Sample[] = [];
    let total = 0;
    let endY = 0;
    let raf = 0;

    const buildPath = (box: DOMRect) => {
      const [first, ...steps] = nodes;
      const L = first.x;
      // Arranca justo debajo de la línea que baja del «TÚ.» (medida), para que el empalme quede recto.
      const stem = document.querySelector<HTMLElement>("[data-ess-stem]")?.getBoundingClientRect();
      // (El navegador pinta su borde izquierdo en un píxel entero: se redondea igual.)
      const cx = stem && stem.width > 0 ? Math.round(stem.left) + stem.width / 2 - box.left : root.clientWidth / 2;
      const r = CURVE;
      const turn = Math.max(r, Math.min(first.y - r * 2, first.y * 0.45));
      const btn = endEl.getBoundingClientRect();
      const by = btn.top + btn.height / 2 - box.top;
      endY = by;
      let d = `M ${cx} 0 V ${turn - r} Q ${cx} ${turn} ${cx - r} ${turn} H ${L + r} Q ${L} ${turn} ${L} ${turn + r}`;

      const row = root.querySelector<HTMLElement>("[data-path-row]")?.getBoundingClientRect();
      // Fila desde `md` (la misma media query que el `grid-cols-3` de los pasos).
      const inRow = steps.length > 1 && row && wide.matches;
      if (!inRow || !row) {
        // Apilados: recto hacia abajo y entra al botón por su izquierda.
        const bx = btn.left - box.left;
        return `${d} V ${by - r} Q ${L} ${by} ${L + r} ${by} H ${bx}`;
      }
      // Fila: por encima de los pasos hacia la derecha, baja por el costado y entra al botón por su derecha.
      const ys = steps[0].y;
      const R = Math.min(row.right - box.left + 40, root.clientWidth - 16);
      const bx = btn.right - box.left;
      d += ` V ${ys - r} Q ${L} ${ys} ${L + r} ${ys} H ${R - r} Q ${R} ${ys} ${R} ${ys + r}`;
      d += ` V ${by - r} Q ${R} ${by} ${R - r} ${by} H ${bx}`;
      return d;
    };

    const measure = () => {
      const box = root.getBoundingClientRect();
      nodes = [...root.querySelectorAll<HTMLElement>("[data-path-node]")].map((el) => {
        const rc = el.getBoundingClientRect();
        return { el, x: rc.left + rc.width / 2 - box.left, y: rc.top + rc.height / 2 - box.top, len: 0 };
      });
      if (nodes.length === 0) return;
      const d = buildPath(box);
      line.setAttribute("d", d);
      base.setAttribute("d", d);
      total = line.getTotalLength();
      line.style.strokeDasharray = `${total} ${total}`;

      // Muestras del recorrido con su «clave» de avance (alto recorrido + parte del ancho).
      samples = [];
      let key = 0;
      let prev = line.getPointAtLength(0);
      const n = Math.max(240, Math.ceil(total / 8));
      for (let i = 0; i <= n; i++) {
        const len = (total * i) / n;
        const pt = line.getPointAtLength(len);
        key += Math.abs(pt.y - prev.y) + H_WEIGHT * Math.abs(pt.x - prev.x);
        samples.push({ len, key, x: pt.x, y: pt.y });
        prev = pt;
      }
      // Cada nodo, en el largo del recorrido donde la línea pasa más cerca.
      for (const node of nodes) {
        let best = Infinity;
        for (const s of samples) {
          const dist = Math.hypot(s.x - node.x, s.y - node.y);
          if (dist < best) {
            best = dist;
            node.len = s.len;
          }
        }
      }
    };

    const setLit = (el: HTMLElement, on: boolean) => {
      const lit = String(on);
      if (el.dataset.lit !== lit) el.dataset.lit = lit;
    };
    const draw = (len: number) => {
      line.style.strokeDashoffset = String(total - len);
      for (const node of nodes) setLit(node.el, len >= node.len - 2);
      setLit(endEl, len >= total - 2);
    };

    const update = () => {
      raf = 0;
      if (paused || reduced.matches || samples.length === 0) return draw(total);
      const vh = window.innerHeight;
      const top = root.getBoundingClientRect().top;
      // 0 cuando la sección asoma por abajo; 1 cuando el botón llega al 62 % del alto.
      const t = Math.min(1, Math.max(0, (vh - top) / (0.38 * vh + endY)));
      const want = t * samples[samples.length - 1].key;
      const hit = samples.find((s) => s.key >= want);
      draw(t >= 1 ? total : (hit?.len ?? total));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      update();
    };

    remeasure();
    // También al cargar las fuentes y al cambiar el ancho: la fila de pasos puede reacomodarse sin que cambie el alto.
    void document.fonts?.ready.then(remeasure);
    const ro = new ResizeObserver(remeasure);
    ro.observe(root);
    const row = root.querySelector<HTMLElement>("[data-path-row]");
    if (row) ro.observe(row);
    // Y cada vez que la sección entra en pantalla: lo de arriba (escenario fijado, imágenes) pudo moverse.
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) remeasure();
    });
    io.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);
    reduced.addEventListener("change", schedule);
    wide.addEventListener("change", remeasure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wide.removeEventListener("change", remeasure);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      reduced.removeEventListener("change", schedule);
      delete endEl.dataset.lit;
    };
  }, [paused]);

  return ref;
}
