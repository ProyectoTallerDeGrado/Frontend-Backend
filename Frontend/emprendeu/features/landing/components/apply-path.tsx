"use client";

import type { ReactNode } from "react";

import { useApplyPath } from "../hooks/use-apply-path";

/**
 * Fondo navy compartido por «Cómo postular» y «Preguntas», con la línea coral que sigue desde el «TÚ.» de
 * «Lo que necesitas saber»: entra arriba al centro, gira a la izquierda, pasa por los nodos (`PathNode`) y
 * termina en el botón de postular, que se enciende al llegarle. Se dibuja con el scroll (`useApplyPath`); sin movimiento queda entera.
 */
export function ApplyPath({ children }: { children: ReactNode }) {
  const ref = useApplyPath<HTMLDivElement>();
  return (
    // `-mt-0.5`: tapa la costura de 1 px que dejaba el escenario fijado de «Lo que necesitas saber».
    <div ref={ref} className="relative isolate -mt-0.5 bg-navy-950">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible">
        <path
          data-path-base
          fill="none"
          stroke="white"
          strokeOpacity=".16"
          strokeWidth="2"
          strokeDasharray="3 9"
          strokeLinecap="round"
        />
        <path data-path-line fill="none" stroke="var(--accent-bright)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {children}
    </div>
  );
}
