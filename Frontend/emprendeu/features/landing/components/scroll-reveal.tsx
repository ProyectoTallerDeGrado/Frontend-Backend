"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Revela con el scroll a los hijos marcados con `data-reveal`: suben y aparecen (CSS, `globals.css`) cuando
 * entran en pantalla, una sola vez. El retraso de cada uno va en `style={delay(ms)}`.
 *
 * La raíz empieza en `data-anim="pending"` (el CSS ya oculta `[data-reveal]` en ese estado, salvo con
 * «reducir movimiento» o sin JavaScript); al montar pasa a `"on"` y cada pieza recibe `data-shown`.
 */
export function ScrollReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.setAttribute("data-anim", "off");
      return;
    }
    root.setAttribute("data-anim", "on");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-shown", "");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    items.forEach((item) => io.observe(item));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-anim="pending" className={className}>
      {children}
    </div>
  );
}
