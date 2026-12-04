"use client";

import { useEffect, useRef } from "react";

/** Velocidad de la cinta (px/s). */
const SPEED = 38;

/**
 * Cinta infinita de una fila de «Docentes y jurados» (bucle `requestAnimationFrame` propio). La lista va repetida
 * `copies` veces y se desplaza en `direction` (−1 a la izquierda, 1 a la derecha); al pasar una copia entera vuelve
 * atrás sin que se note. Con el cursor (o el foco) sobre un retrato (`hover`, índice en la lista repetida) la cinta
 * frena hasta detenerse y ese retrato queda **anclado**: crece sin moverse de bajo el cursor y empuja a sus vecinos
 * hacia los dos lados. Al soltarlo, el ancla se mantiene un momento mientras todo vuelve a su tamaño.
 *
 * Sin movimiento (`moving` en falso: «Pausar animaciones» o «reducir movimiento») no hace nada: la fila se recorre
 * con el scroll horizontal nativo. Fuera de pantalla no calcula.
 */
export function useMentorMarquee({
  direction,
  moving,
  hover,
  perCopy,
}: {
  direction: 1 | -1;
  moving: boolean;
  hover: number | null;
  perCopy: number;
}) {
  const track = useRef<HTMLUListElement>(null);
  const hoverRef = useRef(hover);

  useEffect(() => {
    hoverRef.current = hover;
  }, [hover]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (!moving || perCopy === 0) {
      el.style.transform = "";
      return;
    }

    const card = (i: number) => el.children[i] as HTMLElement | undefined;
    // Ancho de una copia: del primer retrato de una copia al primero de la siguiente.
    const copyWidth = () => {
      const a = card(0);
      const b = card(perCopy);
      return a && b ? b.offsetLeft - a.offsetLeft : 0;
    };
    const center = (c: HTMLElement, offset: number) => c.offsetLeft + c.offsetWidth / 2 + offset;

    let offset = direction < 0 ? 0 : -copyWidth();
    let v = SPEED * direction;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let anchor: { el: HTMLElement; x: number } | null = null;
    let releaseUntil = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;

      const h = hoverRef.current;
      v += ((h === null ? SPEED * direction : 0) - v) * Math.min(1, dt * 5);
      offset += v * dt;

      const target = h === null ? null : card(h);
      if (target) {
        if (anchor?.el !== target) anchor = { el: target, x: center(target, offset) };
        releaseUntil = now + 700;
      } else if (anchor && now > releaseUntil) {
        anchor = null;
      }

      if (anchor) {
        // El retrato anclado sigue la cinta (casi quieta) y no se corre al crecer o encogerse.
        anchor.x += v * dt;
        offset += anchor.x - center(anchor.el, offset);
      } else {
        const w = copyWidth();
        if (w > 0) {
          if (direction < 0 && offset <= -w) offset += w;
          if (direction > 0 && offset >= 0) offset -= w;
        }
      }
      el.style.transform = `translate3d(${offset}px,0,0)`;
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(el);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.style.transform = "";
    };
  }, [direction, moving, perCopy]);

  return track;
}
