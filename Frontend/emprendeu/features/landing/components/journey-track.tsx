"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Solo en escritorio y sin «reducir movimiento»: ahí la sección se fija y las láminas corren de lado. */
const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/** Qué parte del escenario (de izquierda a derecha) marca hasta dónde llega la luz. */
const FOCUS = 0.55;

/** Distancia en px entre el borde de una tarjeta y su nodo en la línea. */
const NODE_GAP = 26;

type Geometry = { d: string; w: number; h: number; nodes: { x: number; y: number; stem: number }[] };

/**
 * Recorrido horizontal ligado al scroll: la sección mide lo que haga falta para que el scroll vertical
 * desplace la tira de láminas de un extremo al otro, mientras el escenario queda fijo. Una línea
 * serpenteante une las fases y se ilumina hasta el punto de lectura; cada fase y su nodo se encienden al
 * llegar la luz. Fuera de ese modo (celular, movimiento reducido) no hay movimiento: las láminas se apilan
 * con CSS y todas se ven encendidas.
 */
export function JourneyTrack({ children, label }: { children: ReactNode; label: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const base = useRef<SVGPathElement>(null);
  const samples = useRef<{ len: number[]; x: number[]; total: number }>({ len: [], x: [], total: 0 });
  const refresh = useRef<() => void>(() => {});
  const [geom, setGeom] = useState<Geometry | null>(null);

  useEffect(() => {
    const o = outer.current;
    const st = stage.current;
    const tr = track.current;
    const b = bar.current;
    if (!o || !st || !tr || !b) return;
    const mq = window.matchMedia(PINNED);
    let frame = 0;
    const phases = () => Array.from(tr.querySelectorAll<HTMLElement>("[data-phase]"));
    const nodes = () => Array.from(tr.querySelectorAll<SVGGElement>("[data-node]"));

    const setLit = (flags: boolean[]) => {
      const ph = phases();
      const nd = nodes();
      flags.forEach((on, i) => {
        const v = String(on);
        if (ph[i] && ph[i].dataset.lit !== v) ph[i].dataset.lit = v;
        if (nd[i] && nd[i].dataset.lit !== v) nd[i].dataset.lit = v;
      });
    };

    const update = () => {
      if (!mq.matches) return;
      const dist = Math.max(0, tr.scrollWidth - st.clientWidth);
      const span = o.offsetHeight - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -o.getBoundingClientRect().top / span)) : 0;
      tr.style.transform = `translate3d(${-p * dist}px,0,0)`;
      b.style.transform = `scaleX(${p})`;

      // Hasta dónde llega la luz: el largo de la curva cuya x alcanza el punto de lectura.
      const focus = p * dist + st.clientWidth * FOCUS;
      const { len, x, total } = samples.current;
      const path = lit.current;
      if (path && total > 0 && x.length > 0) {
        let i = x.findIndex((px) => px >= focus);
        if (i === -1) i = x.length - 1;
        path.style.strokeDashoffset = String(total - len[i]);
      }
      setLit(nodes().map((n) => Number(n.dataset.x) <= focus));
    };

    const measure = () => {
      if (!mq.matches) {
        o.style.height = "";
        tr.style.transform = "";
        b.style.transform = "";
        setGeom(null);
        setLit(phases().map(() => true));
        return;
      }
      o.style.height = `${Math.max(0, tr.scrollWidth - st.clientWidth) + window.innerHeight}px`;

      // Camino que pasa por el borde de cada fase que mira a la línea central.
      const box = tr.getBoundingClientRect();
      const mid = box.height / 2;
      const pts = phases().map((el, i) => {
        const r = el.getBoundingClientRect();
        // El nodo queda a una distancia fija de la tarjeta y un tallo corto lo une a su borde.
        const up = i % 2 === 0;
        const edge = (up ? r.bottom : r.top) - box.top;
        return { x: r.left - box.left + r.width / 2, y: edge + (up ? NODE_GAP : -NODE_GAP), stem: up ? -NODE_GAP : NODE_GAP };
      });
      if (pts.length === 0) return;
      const first = tr.querySelector("[data-intro]")?.getBoundingClientRect();
      const last = tr.querySelector("[data-outro]")?.getBoundingClientRect();
      const startX = first ? first.right - box.left : 0;
      const endX = last ? last.left - box.left : box.width;
      const all = [{ x: startX, y: mid }, ...pts, { x: endX, y: mid }];
      let d = `M ${all[0].x} ${all[0].y}`;
      for (let i = 1; i < all.length; i++) {
        const mx = (all[i - 1].x + all[i].x) / 2;
        d += ` C ${mx} ${all[i - 1].y} ${mx} ${all[i].y} ${all[i].x} ${all[i].y}`;
      }
      setGeom({ d, w: box.width, h: box.height, nodes: pts });
    };

    refresh.current = update;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    const observer = new ResizeObserver(measure);
    observer.observe(tr);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
      observer.disconnect();
    };
  }, []);

  // Con la curva ya dibujada se muestrea su largo para saber, por x, hasta dónde iluminar.
  useEffect(() => {
    const path = base.current;
    const glow = lit.current;
    if (!geom || !path || !glow) {
      samples.current = { len: [], x: [], total: 0 };
      return;
    }
    const total = path.getTotalLength();
    const len: number[] = [];
    const x: number[] = [];
    for (let l = 0; l <= total; l += 4) {
      len.push(l);
      x.push(path.getPointAtLength(l).x);
    }
    samples.current = { len, x, total };
    glow.style.strokeDasharray = String(total);
    glow.style.strokeDashoffset = String(total);
    refresh.current();
  }, [geom]);

  return (
    <div ref={outer} className="lg:motion-safe:h-[420vh]">
      <div
        ref={stage}
        className="lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-screen lg:motion-safe:overflow-hidden lg:motion-safe:pt-[4.5rem]"
      >
        <div
          ref={track}
          role="list"
          aria-label={label}
          className="relative flex flex-col will-change-transform lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:flex-row lg:motion-safe:items-center lg:motion-safe:gap-10 lg:motion-safe:px-[max(2rem,calc((100vw-1240px)/2))] lg:motion-safe:[--card-h:min(18rem,35vh)]"
        >
          {geom && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${geom.w} ${geom.h}`}
              className="pointer-events-none absolute top-0 left-0 z-0 overflow-visible"
              style={{ width: geom.w, height: geom.h }}
            >
              <path ref={base} d={geom.d} fill="none" stroke="white" strokeOpacity=".16" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
              <path
                ref={lit}
                d={geom.d}
                fill="none"
                stroke="var(--accent-bright)"
                strokeWidth="3"
                strokeLinecap="round"
                className="[filter:drop-shadow(0_0_6px_var(--accent-bright))]"
              />
              {geom.nodes.map((n, i) => (
                <g key={i} data-node data-x={n.x} data-lit="false" transform={`translate(${n.x} ${n.y})`} className="group/node">
                  <line y2={n.stem} stroke="currentColor" strokeWidth="2" className="text-white/25 transition-colors duration-500 group-data-[lit=true]/node:text-accent-bright/70" />
                  <circle r="9" className="origin-center [transform-box:fill-box] fill-accent-bright opacity-0 group-data-[lit=true]/node:animate-[node-ping_1.1s_ease-out_1]" />
                  <circle
                    r="7"
                    strokeWidth="2"
                    className="fill-navy-950 stroke-white/30 transition-[fill,stroke] duration-500 group-data-[lit=true]/node:fill-accent-bright group-data-[lit=true]/node:stroke-white"
                  />
                </g>
              ))}
            </svg>
          )}
          {children}
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-1 bg-white/10 lg:motion-safe:block">
          <span ref={bar} className="block size-full origin-left scale-x-0 bg-accent-bright" />
        </div>
      </div>
    </div>
  );
}
