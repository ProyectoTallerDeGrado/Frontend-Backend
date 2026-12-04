"use client";

import { FEATURED } from "../content";
import { BRIDGE_PATH, useFeaturedBridge } from "../hooks/use-featured-bridge";

/** Las dos líneas de un título, la última en coral. */
function Lines({ lines }: { lines: readonly string[] }) {
  return lines.map((line, i) => (
    <span key={line} className={i === lines.length - 1 ? "block text-accent-bright" : "block"}>
      {line}
    </span>
  ));
}

/**
 * Puente hacia «Emprendedores destacados» (`useFeaturedBridge`): la línea de «El camino» sigue, rodea «Algunos
 * ya hicieron realidad sus ideas» y termina en un nodo que crece en un círculo blanco con el título de los
 * destacados, hasta cubrir la pantalla. En celular y con «reducir movimiento» es estático: el bloque navy con
 * la línea ya dibujada y, debajo, el título sobre blanco.
 */
export function FeaturedBridge() {
  const ref = useFeaturedBridge<HTMLDivElement>();

  return (
    <div ref={ref} className="relative lg:motion-safe:h-[320vh]">
      <div
        data-bridge-stage
        className="relative overflow-hidden lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-[100svh] lg:motion-safe:bg-navy-950"
      >
        <div className="relative bg-navy-950 text-white lg:motion-safe:absolute lg:motion-safe:inset-0">
          <div data-bridge-layer className="relative will-change-[translate] lg:motion-safe:absolute lg:motion-safe:inset-0">
            <svg aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              <path
                data-bridge-line
                d={BRIDGE_PATH}
                fill="none"
                stroke="var(--accent-bright)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1"
                vectorEffect="non-scaling-stroke"
                className="[filter:drop-shadow(0_0_6px_var(--accent-bright))]"
              />
            </svg>
            <div
              data-bridge-text
              className="relative mx-auto max-w-3xl px-10 pt-28 pb-40 text-center lg:motion-safe:absolute lg:motion-safe:inset-x-0 lg:motion-safe:top-[24%] lg:motion-safe:p-0"
            >
              <span className="text-sm font-semibold tracking-[.2em] text-sky uppercase">{FEATURED.bridge.label}</span>
              <p className="mt-6 font-heading text-[clamp(34px,4.6vw,64px)] leading-[1.02] font-bold tracking-[-.03em] text-balance">
                <Lines lines={FEATURED.bridge.titleLines} />
              </p>
              <p className="mt-6 text-lg text-on-navy-muted">{FEATURED.bridge.text}</p>
            </div>
            {/* Nodo final (sin movimiento); con movimiento lo reemplaza el círculo. */}
            <span
              aria-hidden="true"
              className="absolute top-[95%] left-1/2 size-[18px] -translate-1/2 rounded-full bg-accent-bright ring-2 ring-white lg:motion-safe:hidden"
            />
          </div>
        </div>

        <div
          data-bridge-circle
          aria-hidden="true"
          className="pointer-events-none absolute hidden rounded-full border-[7px] border-accent-bright bg-white"
        />

        <div
          data-bridge-heading
          className="relative bg-white px-6 pt-20 pb-6 text-center lg:motion-safe:invisible lg:motion-safe:absolute lg:motion-safe:inset-x-0 lg:motion-safe:bg-transparent lg:motion-safe:p-0"
        >
          <span className="text-sm font-semibold tracking-[.2em] text-primary uppercase">{FEATURED.label}</span>
          <h2
            id="destacados-title"
            className="mt-4 font-heading text-[clamp(36px,4.8vw,68px)] leading-[1] font-bold tracking-[-.03em] text-navy-950"
          >
            <Lines lines={FEATURED.titleLines} />
          </h2>
          <span aria-hidden="true" className="mx-auto mt-6 block h-1.5 w-24 rounded-full bg-accent-bright" />
          <p data-bridge-lead className="mx-auto mt-6 max-w-[52ch] px-6 text-lg leading-relaxed text-muted-foreground">
            {FEATURED.lead}
          </p>
        </div>
      </div>
    </div>
  );
}
